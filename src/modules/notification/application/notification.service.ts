import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MAILER, type IMailer } from '../domain/mailer.interface';
import {
  internalLeadAlertTemplate,
  leadConfirmationTemplate,
  type LeadTemplateData,
  type LeadType,
} from './templates/lead-templates';

@Injectable()
export class NotificationService {
  constructor(
    @Inject(MAILER) private readonly mailer: IMailer,
    private readonly configService: ConfigService,
  ) {}

  async sendLeadConfirmation(
    leadType: LeadType,
    data: LeadTemplateData,
  ): Promise<void> {
    const { subject, text, html } = leadConfirmationTemplate(leadType, data);
    await this.mailer.send({
      to: data.email,
      subject,
      text,
      html,
      logLabel: `${leadType} confirmation`,
    });
  }

  async sendInternalLeadAlert(
    leadType: LeadType,
    data: LeadTemplateData,
  ): Promise<void> {
    const to = this.configService.get<string>(
      'smtp.salesTeamAlertEmail',
      'sales@vbhc.com',
    );
    const { subject, text, html } = internalLeadAlertTemplate(leadType, data);
    await this.mailer.send({
      to,
      subject,
      text,
      html,
      logLabel: `${leadType} internal alert`,
    });
  }
}
