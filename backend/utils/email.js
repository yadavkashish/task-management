const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Sends an OTP email to the user.
 */
async function sendOTPEmail(email, otp) {
  try {
    await resend.emails.send({
      from: "Amora <no-reply@amoraonline.in>",
      to: email,
      subject: "Your OTP Code",
      html: `
        <div style="font-family: sans-serif; padding: 20px;">
          <h2>Your OTP</h2>
          <p>Use this code to verify your email:</p>
          <h1 style="color: #4F46E5; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
          <p>This code is valid for 5 minutes.</p>
        </div>
      `
    });
  } catch (error) {
    console.error("Error sending OTP email:", error);
  }
}

/**
 * Sends a welcome email to the user.
 */
async function sendWelcomeEmail(email, name) {
  try {
    await resend.emails.send({
      from: "Auth App <onboarding@resend.dev>",
      to: email,
      subject: "Welcome 🎉",
      html: `<h2>Welcome ${name || ""}</h2>`
    });
  } catch (error) {
    console.error("Error sending welcome email:", error);
  }
}

module.exports = {
  sendOTPEmail,
  sendWelcomeEmail
};