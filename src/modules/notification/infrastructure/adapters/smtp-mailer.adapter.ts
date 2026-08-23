import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { IMailer, SendMailInput } from '../../domain/mailer.interface';

/**
 * SMTP transport — Mailhog locally, SES (or any SMTP relay) in production via
 * the same env config. Send failures are logged and swallowed rather than
 * thrown: a lead has already been persisted by the time we notify, so a mail
 * outage must not fail the visitor's submission.
 */
@Injectable()
export class SmtpMailerAdapter implements IMailer {
  private readonly logger = new Logger(SmtpMailerAdapter.name);
  private readonly transporter: Transporter;
  private readonly from: string;

  constructor(private readonly configService: ConfigService) {
    const user = this.configService.get<string>('smtp.user');
    const password = this.configService.get<string>('smtp.password');
    const secure = this.configService.get<boolean>('smtp.secure', false);
    const hasAuth = Boolean(user && password);

    this.from = this.configService.get<string>(
      'smtp.from',
      'VBHC <no-reply@vbhc.com>',
    );
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('smtp.host', 'localhost'),
      port: this.configService.get<number>('smtp.port', 1025),
      secure,
      auth: hasAuth ? { user, pass: password } : undefined,
      // A non-secure, unauthenticated relay is a local dev mail catcher
      // (Mailhog/maildev). Those advertise STARTTLS with a self-signed cert
      // that nodemailer then rejects, so skip the upgrade for that case only.
      // Any real relay sets SMTP_SECURE=true or credentials and keeps TLS.
      ignoreTLS: !secure && !hasAuth,
    });
  }

  async send(input: SendMailInput): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: this.from,
        to: input.to,
        subject: input.subject,
        text: input.text,
        html: input.html,
      });
      this.logger.log(`Sent ${input.logLabel}`);
    } catch (error) {
      // Logs the non-PII label, never the subject or recipient — both embed the
      // lead's name/address (Section 15: no sensitive information in logs).
      this.logger.error(
        `Failed to send ${input.logLabel}: ${error instanceof Error ? error.message : 'unknown error'}`,
      );
    }
  }
}
