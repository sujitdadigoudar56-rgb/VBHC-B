import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IncomingMessage } from 'http';
import { LoggerModule as PinoLoggerModule } from 'nestjs-pino';
import { randomUUID } from 'crypto';
import { CORRELATION_ID_HEADER } from './correlation-id.middleware';

const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'req.body.password',
  'req.body.email',
  'req.body.phoneNumber',
  'req.body.fullName',
  'res.headers["set-cookie"]',
];

/**
 * Structured JSON logging (Section 15). Every log line carries the request's
 * correlation id; PII fields (email/phone/name/credentials) are redacted from
 * application logs — the restricted-access audit.audit_logs table is the only
 * place that legitimately records that data (Section 8: Security/RBAC model).
 */
@Module({
  imports: [
    PinoLoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        pinoHttp: {
          level: configService.get<string>('log.level', 'info'),
          redact: { paths: REDACT_PATHS, censor: '[REDACTED]' },
          genReqId: (req: IncomingMessage) => {
            const header = req.headers[CORRELATION_ID_HEADER];
            const value = Array.isArray(header) ? header[0] : header;
            return value && value.length > 0 ? value : randomUUID();
          },
          customProps: (req: IncomingMessage & { id?: unknown }) => ({
            correlationId: req.id,
          }),
          transport:
            configService.get<string>('app.env') === 'development'
              ? {
                  target: 'pino-pretty',
                  options: { colorize: true, singleLine: true },
                }
              : undefined,
        },
      }),
    }),
  ],
  exports: [PinoLoggerModule],
})
export class LoggerModule {}
