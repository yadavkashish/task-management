import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendOTPEmail(email: string, otp: string) {
  await resend.emails.send({
     from: "Amora <no-reply@amoraonline.in>",
    to: email,
    subject: "Your OTP Code",
    html: `
      <h2>Your OTP</h2>
      <p>Use this code to verify your email:</p>
      <h1>${otp}</h1>
      <p>Valid for 5 minutes.</p>
    `
  });
}

export async function sendWelcomeEmail(email: string, name?: string) {
  await resend.emails.send({
    from: "Auth App <onboarding@resend.dev>",
    to: email,
    subject: "Welcome 🎉",
    html: `<h2>Welcome ${name ?? ""}</h2>`
  });
}
