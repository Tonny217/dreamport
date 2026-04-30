import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'DreamPort <noreply@dreamport.com>',
      to,
      subject,
      html,
      text
    });
    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Email error:', error);
    throw error;
  }
};

export const sendApplicationStatusEmail = async (user, application, opportunity) => {
  const subject = `Application Update: ${opportunity.title}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">DreamPort Application Update</h2>
      <p>Hello ${user.name},</p>
      <p>Your application for <strong>${opportunity.title}</strong> in ${opportunity.country} has been updated.</p>
      <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 0; font-size: 18px; font-weight: bold; color: #2563eb;">
          Status: ${application.status}
        </p>
      </div>
      <p>Log in to your dashboard to view full details.</p>
      <a href="${process.env.CLIENT_URL}/dashboard" 
         style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; 
                text-decoration: none; border-radius: 6px; margin-top: 10px;">
        View Dashboard
      </a>
      <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
        This is an automated message from DreamPort. Please do not reply.
      </p>
    </div>
  `;

  return sendEmail({ to: user.email, subject, html });
};

export const sendWelcomeEmail = async (user) => {
  const subject = 'Welcome to DreamPort!';
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2563eb;">Welcome to DreamPort, ${user.name}!</h2>
      <p>Your journey to working and studying abroad starts now.</p>
      <div style="background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h3 style="margin-top: 0;">Next Steps:</h3>
        <ol>
          <li>Complete your profile</li>
          <li>Upload your documents</li>
          <li>Browse opportunities</li>
          <li>Apply to your dream position</li>
        </ol>
      </div>
      <a href="${process.env.CLIENT_URL}/dashboard" 
         style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; 
                text-decoration: none; border-radius: 6px;">
        Go to Dashboard
      </a>
    </div>
  `;

  return sendEmail({ to: user.email, subject, html });
};