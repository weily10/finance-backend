// sendEmail.ts
import { Resend } from "resend";

export async function sendEmail(to: string, link: string) {
  const resend = new Resend(process.env.RESEND_API_KEY);

  const { error } = await resend.emails.send({
    from: process.env.MAIL_FROM!,
    to,
    subject: "Reset your FFS password",
    html: `<p><a href="${link}">Reset your password</a></p>
           <p>This link expires in 15 minutes. If you didn't ask for it, ignore this email.</p>`,
  });

  // Resend returns errors instead of throwing them
  if (error) throw new Error(error.message);
}
