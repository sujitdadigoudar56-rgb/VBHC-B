export const MAILER = Symbol('MAILER');

export interface SendMailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
  /**
   * Non-PII label used for log lines. Subjects and recipients routinely embed a
   * lead's name or address, so neither may be logged (Section 15: no sensitive
   * information in logs) — this is what gets logged instead.
   */
  logLabel: string;
}

/**
 * Transport abstraction so the Notification module's application logic never
 * depends on nodemailer/SES directly (Section 29: swapping in SES or adding
 * SMS/FCM later is a new adapter behind this interface, not a rewrite).
 */
export interface IMailer {
  send(input: SendMailInput): Promise<void>;
}
