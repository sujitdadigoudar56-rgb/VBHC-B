import { registerAs } from '@nestjs/config';

export interface ChatConfig {
  /** IANA zone the staffed hours are expressed in. */
  timezone: string;
  /** Inclusive open hour and exclusive close hour, 0-23, local to `timezone`. */
  openHour: number;
  closeHour: number;
  /** Staffed weekdays, 0 = Sunday .. 6 = Saturday. */
  days: number[];
  daysLabel: string;
  replyWindow: string;
}

function parseDays(raw: string | undefined): number[] {
  const parsed = (raw ?? '1,2,3,4,5,6')
    .split(',')
    .map((day) => Number.parseInt(day.trim(), 10))
    .filter((day) => Number.isInteger(day) && day >= 0 && day <= 6);
  return parsed.length > 0 ? parsed : [1, 2, 3, 4, 5, 6];
}

export default registerAs('chat', (): ChatConfig => ({
  timezone: process.env.CHAT_TIMEZONE ?? 'Asia/Kolkata',
  openHour: parseInt(process.env.CHAT_OPEN_HOUR ?? '9', 10),
  closeHour: parseInt(process.env.CHAT_CLOSE_HOUR ?? '18', 10),
  days: parseDays(process.env.CHAT_DAYS),
  daysLabel: process.env.CHAT_DAYS_LABEL ?? 'Monday to Saturday',
  replyWindow: process.env.CHAT_REPLY_WINDOW ?? 'within 2 hours',
}));
