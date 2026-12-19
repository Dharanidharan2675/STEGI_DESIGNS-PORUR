import nodemailer from 'nodemailer';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function sendViaResend({ to, subject, text, replyTo, attachments }) {
  const apiKey = Netlify.env.get('RESEND_API_KEY');
  if (!apiKey) return null;

  const payload = {
    from: Netlify.env.get('RESEND_FROM') || 'STEGI Portal <onboarding@resend.dev>',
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

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify(payload)
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Resend API error: ${data?.message || `HTTP ${res.status}`}`);
  }

  return {
    success: true,
    simulated: false,
    provider: 'resend',
    messageId: data?.id || `resend-${Date.now()}`
  };
}

async function sendViaBrevo({ to, subject, text, replyTo, attachments }) {
  const apiKey = Netlify.env.get('BREVO_API_KEY');
  if (!apiKey) return null;

  const payload = {
    sender: {
      name: 'STEGI Portal',
      email: Netlify.env.get('BREVO_SENDER_EMAIL') || to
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

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'api-key': apiKey
    },
    body: JSON.stringify(payload)
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`Brevo API error: ${data?.message || `HTTP ${res.status}`}`);
  }

  return {
    success: true,
    simulated: false,
    provider: 'brevo',
    messageId: data?.messageId || `brevo-${Date.now()}`
  };
}

async function sendViaSmtp({ fromLabel, to, subject, text, replyTo, attachments }) {
  const host = Netlify.env.get('SMTP_HOST');
  const port = parseInt(Netlify.env.get('SMTP_PORT') || '587', 10);
  const user = Netlify.env.get('SMTP_USER');
  const pass = Netlify.env.get('SMTP_PASS');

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
    messageId: info?.messageId || `smtp-${Date.now()}`
  };
}

async function dispatchEmail(options) {
  if (Netlify.env.get('RESEND_API_KEY')) {
    return sendViaResend(options);
  }
  if (Netlify.env.get('BREVO_API_KEY')) {
    return sendViaBrevo(options);
  }

  const smtpResult = await sendViaSmtp(options);
  if (smtpResult) {
    return smtpResult;
  }

  return {
    success: false,
    simulated: true,
    provider: 'none',
    messageId: `unconfigured-${Date.now()}`
  };
}

export async function sendEnquiryEmail(enquiryData, recipientEmail) {
  const targetEmail =
    recipientEmail || Netlify.env.get('EMAIL_RECIPIENT') || 'stegi.designs@gmail.com';

  const textContent = `New Project Enquiry Received at STEGI Designs & Construction

Client Name: ${enquiryData.name}
Phone/WhatsApp: ${enquiryData.phone}
Email: ${enquiryData.email || 'N/A'}
Required Service: ${enquiryData.service}
Plot Size: ${enquiryData.plotSize || 'Not specified'}
Budget: ${enquiryData.budget || 'Prefer to discuss'}

Project Scope & Site Details:
${enquiryData.message || 'No additional notes provided'}

Timestamp: ${new Date().toISOString()}
--------------------------------------------------
Sent from STEGI Designs Netlify Portal`;

  return dispatchEmail({
    fromLabel: 'STEGI Portal',
    to: targetEmail,
    subject: `[STEGI Project Enquiry] ${enquiryData.service} - ${enquiryData.name}`,
    text: textContent,
    replyTo: enquiryData.email
  });
}

export async function sendCareerEmail(careerData, recipientEmail) {
  const targetEmail =
    recipientEmail || Netlify.env.get('EMAIL_RECIPIENT') || 'stegi.designs@gmail.com';

  const textContent = `New Career Application Received at STEGI Designs & Construction

Applicant Name: ${careerData.name}
Email Address: ${careerData.email}
Contact Phone: ${careerData.phone}
Discipline / Expertise: ${careerData.discipline || careerData.position}
Resume / Portfolio File: ${careerData.resumeFileName || 'Direct File Attached'}

Timestamp: ${new Date().toISOString()}
--------------------------------------------------
Sent from STEGI HR Career Intake`;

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
}
