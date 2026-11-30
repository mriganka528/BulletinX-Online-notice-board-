import nodemailer from "nodemailer";

const escapeHtml = (value: string) => value
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");

export async function sendMail(email: string, subject: string, message: string): Promise<boolean> {
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  if (!user || !password) {
    console.error("Email delivery is not configured");
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: process.env.SMTP_SECURE !== "false",
    auth: { user, pass: password },
  });

  try {
    const recipientName = escapeHtml(email.split("@")[0]);
    const safeSubject = escapeHtml(subject);
    const safeMessage = escapeHtml(message).replaceAll("\n", "<br />");
    await transporter.sendMail({
      from: { name: "BulletinX", address: process.env.SMTP_FROM ?? user },
      to: email,
      subject,
      text: message,
      html: `<div style="max-width:600px;margin:auto;font-family:Arial,sans-serif"><h1>Important Notification</h1><p>Dear <strong>${recipientName}</strong>,</p><p>You have received a message from the BulletinX admin team.</p><h2>${safeSubject}</h2><p>${safeMessage}</p><p>Team BulletinX</p></div>`,
    });
    return true;
  } catch (error) {
    console.error("Email delivery failed", error);
    return false;
  }
}
