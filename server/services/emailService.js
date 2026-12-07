const nodemailer = require('nodemailer');

const createTransporter = () => {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass && pass !== 'your_app_password') {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });
  }

  // Simulated email delivery logger when SMTP credentials are not configured yet
  return {
    sendMail: async (mailOptions) => {
      console.log('--------------------------------------------------');
      console.log('[Email Notification Simulated Delivery]');
      console.log(`To: ${mailOptions.to}`);
      console.log(`Subject: ${mailOptions.subject}`);
      console.log(`Attachments: ${mailOptions.attachments ? mailOptions.attachments.map(a => a.filename).join(', ') : 'None'}`);
      console.log(`Body:\n${mailOptions.text || mailOptions.html}`);
      console.log('--------------------------------------------------');
      return { messageId: 'simulated-' + Date.now(), accepted: [mailOptions.to] };
    }
  };
};

const sendEnquiryEmail = async (enquiryData, recipientEmail) => {
  const targetEmail = recipientEmail || process.env.EMAIL_RECIPIENT || 'stegi.designs@gmail.com';
  const transporter = createTransporter();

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

  return transporter.sendMail({
    from: `"STEGI Portal" <${process.env.SMTP_USER || 'stegi.designs@gmail.com'}>`,
    to: targetEmail,
    subject: `[STEGI Project Enquiry] ${enquiryData.service} - ${enquiryData.name}`,
    text: textContent
  });
};

const sendCareerEmail = async (careerData, recipientEmail) => {
  const targetEmail = recipientEmail || process.env.EMAIL_RECIPIENT || 'stegi.designs@gmail.com';
  const transporter = createTransporter();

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

  const mailOptions = {
    from: `"STEGI Careers" <${process.env.SMTP_USER || 'stegi.designs@gmail.com'}>`,
    to: targetEmail,
    subject: `[STEGI Career Application] ${careerData.discipline || careerData.position} - ${careerData.name}`,
    text: textContent
  };

  // Attach resume file if uploaded
  if (careerData.resumeBase64 && careerData.resumeFileName) {
    const rawBase64 = careerData.resumeBase64.replace(/^data:[^;]+;base64,/, '');
    mailOptions.attachments = [
      {
        filename: careerData.resumeFileName,
        content: rawBase64,
        encoding: 'base64'
      }
    ];
  }

  return transporter.sendMail(mailOptions);
};

module.exports = { sendEnquiryEmail, sendCareerEmail };
