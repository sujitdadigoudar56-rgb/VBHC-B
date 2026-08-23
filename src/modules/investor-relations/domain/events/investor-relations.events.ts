import { DomainEvent } from '../../../../shared/domain/domain-event';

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
      'investor-relations.financial-report.published',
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
    super('investor-relations.share-info.updated', payload, correlationId);
  }
}
