export type LeadType =
  'CONSULTATION_REQUEST' | 'NRI_ENQUIRY' | 'SCHEDULED_CALL' | 'CHAT_MESSAGE';

const LEAD_LABEL: Record<LeadType, string> = {
  CONSULTATION_REQUEST: 'private consultation request',
  NRI_ENQUIRY: 'NRI enquiry',
  SCHEDULED_CALL: 'call-back request',
  CHAT_MESSAGE: 'chat message',
};

export interface LeadTemplateData {
  fullName: string;
  email: string;
  phoneNumber?: string;
  /** Free-form label/value rows rendered into the internal alert. */
  details?: Array<{ label: string; value: string }>;
}

function layout(bodyHtml: string): string {
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#f8f7f5;font-family:Arial,Helvetica,sans-serif;color:#192954;">
  <table role="presentation" width="100%" style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-top:3px solid #c8a165;">
    <tr><td style="padding:32px;">${bodyHtml}</td></tr>
    <tr><td style="padding:0 32px 32px;font-size:12px;color:#64748b;">VBHC Value Homes Private Limited</td></tr>
  </table></body></html>`;
}

/** Confirmation sent to the visitor who submitted the form. */
export function leadConfirmationTemplate(
  leadType: LeadType,
  data: LeadTemplateData,
) {
  const label = LEAD_LABEL[leadType];
  const subject = `We've received your ${label}`;
  const text = `Hello ${data.fullName},\n\nThank you for your ${label}. One of our advisors will be in touch within 24 business hours.\n\n— VBHC Value Homes`;
  const html = layout(
    `<h1 style="margin:0 0 16px;font-size:22px;">Thank you, ${escapeHtml(data.fullName)}</h1>
     <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#64748b;">
       We've received your ${label}. One of our advisors will be in touch within 24 business hours.
     </p>`,
  );
  return { subject, text, html };
}

/** Alert sent to the internal sales desk. */
export function internalLeadAlertTemplate(
  leadType: LeadType,
  data: LeadTemplateData,
) {
  const label = LEAD_LABEL[leadType];
  const subject = `New ${label}: ${data.fullName}`;

  const rows = [
    { label: 'Name', value: data.fullName },
    { label: 'Email', value: data.email },
    ...(data.phoneNumber ? [{ label: 'Phone', value: data.phoneNumber }] : []),
    ...(data.details ?? []),
  ];

  const text = `New ${label}\n\n${rows.map((r) => `${r.label}: ${r.value}`).join('\n')}`;
  const html = layout(
    `<h1 style="margin:0 0 16px;font-size:20px;">New ${label}</h1>
     <table role="presentation" style="width:100%;font-size:14px;border-collapse:collapse;">
       ${rows
         .map(
           (row) =>
             `<tr><td style="padding:6px 0;color:#64748b;width:180px;">${escapeHtml(row.label)}</td><td style="padding:6px 0;font-weight:bold;">${escapeHtml(row.value)}</td></tr>`,
         )
         .join('')}
     </table>`,
  );
  return { subject, text, html };
}

/** Lead data is visitor-supplied, so every interpolated value is escaped. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
