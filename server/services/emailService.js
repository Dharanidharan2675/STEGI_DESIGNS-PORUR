const https = require('https');
const nodemailer = require('nodemailer');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const postJson = (hostname, path, headers, payload) =>
  new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);
    const req = https.request(
      {
        hostname,
        path,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
          ...headers
        },
        timeout: 10000
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          let parsed = null;
          try {
            parsed = raw ? JSON.parse(raw) : {};
          } catch {
            parsed = { raw };
          }
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(parsed);
          } else {
            const msg = parsed?.message || parsed?.error?.message || `HTTP ${res.statusCode}`;
            reject(new Error(`${hostname} API error: ${msg}`));
          }
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error(`${hostname} request timed out`));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });

const sendViaResend = async ({ to, subject, text, replyTo, attachments }) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;

  const payload = {
    from: process.env.RESEND_FROM || 'STEGI Portal <onboarding@resend.dev>',
    to: [to],
    subject,
    text
  };

  if (replyTo && EMAIL_REGEX.test(replyTo)) {
    payload.reply_to = replyTo;
  }
  if (attachments && attachments.length > 0) {
    payload.attachments = attachments.map((a) => ({
      filename: a.filename,
      content: a.content
    }));
  }

  const data = await postJson(
    'api.resend.com',
    '/emails',
    { Authorization: `Bearer ${apiKey}` },
    payload
  );

  return {
    success: true,
    simulated: false,
    provider: 'resend',
    messageId: data?.id || 'resend-' + Date.now()
  };
};

const sendViaBrevo = async ({ to, subject, text, replyTo, attachments }) => {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return null;

  const payload = {
    sender: {
      name: 'STEGI Portal',
      email: process.env.BREVO_SENDER_EMAIL || to
    },
    to: [{ email: to }],
    subject,
    textContent: text
  };

  if (replyTo && EMAIL_REGEX.test(replyTo)) {
    payload.replyTo = { email: replyTo };
  }
  if (attachments && attachments.length > 0) {
    payload.attachment = attachments.map((a) => ({
      name: a.filename,
      content: a.content
    }));
  }

  const data = await postJson(
    'api.brevo.com',
    '/v3/smtp/email',
    {
      'api-key': apiKey,
      Accept: 'application/json'
    },
    payload
  );

  return {
    success: true,
    simulated: false,
    provider: 'brevo',
    messageId: data?.messageId || 'brevo-' + Date.now()
  };
};

const sendViaSmtp = async ({ fromLabel, to, subject, text, replyTo, attachments }) => {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass || pass === 'your_app_password') {
    return null;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });

  const mailOptions = {
    from: `"${fromLabel}" <${user}>`,
    to,
    subject,
    text
  };

  if (replyTo && EMAIL_REGEX.test(replyTo)) {
    mailOptions.replyTo = replyTo;
  }
  if (attachments && attachments.length > 0) {
    mailOptions.attachments = attachments.map((a) => ({
      filename: a.filename,
      content: a.content,
      encoding: 'base64'
    }));
  }

  const info = await transporter.sendMail(mailOptions);
  return {
    success: true,
    simulated: false,
    provider: 'smtp',
    messageId: info?.messageId || 'smtp-' + Date.now()
  };
};

const dispatchEmail = async (options) => {
  // Prefer HTTPS email APIs (port 443) so Render free tier never blocks outbound mail
  if (process.env.RESEND_API_KEY) {
    return sendViaResend(options);
  }
  if (process.env.BREVO_API_KEY) {
    return sendViaBrevo(options);
  }

  const smtpResult = await sendViaSmtp(options);
  if (smtpResult) {
    return smtpResult;
  }

  // Simulated email delivery logger when no email provider is configured
  console.log('--------------------------------------------------');
  console.log('[Email Notification Simulated Delivery]');
  console.log(`To: ${options.to}`);
  console.log(`Subject: ${options.subject}`);
  console.log(
    `Attachments: ${options.attachments ? options.attachments.map((a) => a.filename).join(', ') : 'None'}`
  );
  console.log(`Body:\n${options.text}`);
  console.log('--------------------------------------------------');

  return {
    success: false,
    simulated: true,
    provider: 'simulated',
    messageId: 'simulated-' + Date.now()
  };
};

const sendEnquiryEmail = async (enquiryData, recipientEmail) => {
  const targetEmail = recipientEmail || process.env.EMAIL_RECIPIENT || 'stegi.designs@gmail.com';

  const textContent = `
New Project Enquiry Received at STEGI Designs & Construction

Client Name: ${enquiryData.name}
Phone/WhatsApp: ${enquiryData.phone}
Email: ${enquiryData.email || 'N/A'}
Required Service: ${enquiryData.service}

Project Scope & Site Details:
${enquiryData.message || 'No additional notes provided'}

Timestamp: ${new Date().toLocaleString()}
--------------------------------------------------
Sent from STEGI Designs Portal
`;

  return dispatchEmail({
    fromLabel: 'STEGI Portal',
    to: targetEmail,
    subject: `[STEGI Project Enquiry] ${enquiryData.service} - ${enquiryData.name}`,
    text: textContent,
    replyTo: enquiryData.email
  });
};

const sendCareerEmail = async (careerData, recipientEmail) => {
  const targetEmail = recipientEmail || process.env.EMAIL_RECIPIENT || 'stegi.designs@gmail.com';

  const textContent = `
New Career Application Received at STEGI Designs & Construction

Applicant Name: ${careerData.name}
Email Address: ${careerData.email}
Contact Phone: ${careerData.phone}
Discipline / Expertise: ${careerData.discipline || careerData.position}
Resume / Portfolio File: ${careerData.resumeFileName || 'Direct File Attached'}

Timestamp: ${new Date().toLocaleString()}
--------------------------------------------------
Sent from STEGI HR Career Intake
`;

  const attachments = [];
  if (careerData.resumeBase64 && careerData.resumeFileName) {
    const rawBase64 = careerData.resumeBase64.replace(/^data:[^;]+;base64,/, '');
    attachments.push({
      filename: careerData.resumeFileName,
      content: rawBase64
    });
  }

  return dispatchEmail({
    fromLabel: 'STEGI Careers',
    to: targetEmail,
    subject: `[STEGI Career Application] ${careerData.discipline || careerData.position} - ${careerData.name}`,
    text: textContent,
    replyTo: careerData.email,
    attachments
  });
};

module.exports = { sendEnquiryEmail, sendCareerEmail };
