const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendOTPEmail = async (email, otp) => {
  const mailOptions = {
    from: `"Catip App" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Kode OTP Reset Password - Catip',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="color: #1976D2; margin-bottom: 16px;">Reset Password</h2>
        <p style="color: #333; font-size: 14px;">Kode OTP untuk reset password akun Catip Anda:</p>
        <div style="background: #F1F5F9; border-radius: 12px; padding: 20px; text-align: center; margin: 20px 0;">
          <h1 style="color: #1976D2; font-size: 36px; letter-spacing: 8px; margin: 0;">${otp}</h1>
        </div>
        <p style="color: #666; font-size: 13px;">Kode ini berlaku selama <b>5 menit</b>. Jangan bagikan kode ini kepada siapapun.</p>
        <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 20px 0;" />
        <p style="color: #94A3B8; font-size: 11px;">Jika Anda tidak meminta reset password, abaikan email ini.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendOTPEmail };