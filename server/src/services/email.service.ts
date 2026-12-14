import nodemailer from 'nodemailer';
import { EnvVar, getEnv } from '../constants/env';

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

class EmailService {
  private transporter: nodemailer.Transporter | null = null;

  private getTransporter(): nodemailer.Transporter {
    if (!this.transporter) {
      const port = Number(getEnv(EnvVar.SMTP_PORT, '587'));
      const smtpUser = getEnv(EnvVar.SMTP_USER);
      const smtpPass = getEnv(EnvVar.SMTP_PASS);
      this.transporter = nodemailer.createTransport({
        host: getEnv(EnvVar.SMTP_HOST, 'localhost'),
        port,
        secure: port === 465,
        auth:
          smtpUser && smtpPass
            ? {
                user: smtpUser,
                pass: smtpPass,
              }
            : undefined,
      });
    }
    return this.transporter;
  }

  /**
   * Generic email sender that can be reused for any email type (OTP, welcome, notifications, etc.).
   */
  async sendEmail({ to, subject, html, text }: SendEmailOptions): Promise<void> {
    const from = getEnv(EnvVar.SMTP_FROM);
    const transporter = this.getTransporter();

    await transporter.sendMail({
      from,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]+>/g, ''),
    });
  }

  /**
   * Sends a 6-digit password reset OTP email.
   */
  async sendOtpEmail(to: string, otp: string): Promise<void> {
    const subject = 'Your Lucy Password Reset Code';
    const html = `
      <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
        <h2 style="margin-bottom: 16px;">Reset your password</h2>
        <p style="margin-bottom: 16px;">Use the following 6-digit verification code to reset your Lucy password:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 6px; padding: 16px; background: #f4f4f5; border-radius: 8px; text-align: center; margin-bottom: 16px;">
          ${otp}
        </div>
        <p style="color: #71717a; font-size: 14px;">This code will expire in 10 minutes. If you did not request a password reset, you can safely ignore this email.</p>
      </div>
    `;
    const text = `Your Lucy password reset code is: ${otp}. This code will expire in 10 minutes.`;

    await this.sendEmail({ to, subject, html, text });
  }
}

export const emailService = new EmailService();
