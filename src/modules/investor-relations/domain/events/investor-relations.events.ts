import { DomainEvent } from '../../../../shared/domain/domain-event';

export const INVESTOR_RELATIONS_EVENTS = {
  FINANCIAL_REPORT_PUBLISHED: 'investor-relations.financial-report.published',
  SHARE_INFO_UPDATED: 'investor-relations.share-info.updated',
} as const;

export interface FinancialReportPublishedPayload {
  financialReportId: string;
  reportType: string;
}

export class FinancialReportPublishedEvent extends DomainEvent<FinancialReportPublishedPayload> {
  constructor(
    payload: FinancialReportPublishedPayload,
    correlationId?: string,
  ) {
    super(
      INVESTOR_RELATIONS_EVENTS.FINANCIAL_REPORT_PUBLISHED,
      payload,
      correlationId,
    );
  }
}

export interface ShareInfoUpdatedPayload {
  shareInfoId: string;
}

export class ShareInfoUpdatedEvent extends DomainEvent<ShareInfoUpdatedPayload> {
  constructor(payload: ShareInfoUpdatedPayload, correlationId?: string) {
    super(INVESTOR_RELATIONS_EVENTS.SHARE_INFO_UPDATED, payload, correlationId);
  }
}
