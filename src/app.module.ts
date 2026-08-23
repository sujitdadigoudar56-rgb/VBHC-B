import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import awsConfig from './config/aws.config';
import configuration from './config/configuration';
import databaseConfig from './config/database.config';
import redisConfig from './config/redis.config';
import revalidationConfig from './config/revalidation.config';
import chatConfig from './config/chat.config';
import { validateEnv } from './config/env.validation';

import { PrismaModule } from './shared/infrastructure/prisma/prisma.module';
import { RedisModule } from './shared/infrastructure/redis/redis.module';
import { S3Module } from './shared/infrastructure/s3/s3.module';
import { LoggerModule } from './shared/infrastructure/logging/logger.module';
import { CorrelationIdMiddleware } from './shared/infrastructure/logging/correlation-id.middleware';
import { EventBusModule } from './shared/application/event-bus/event-bus.module';
import { HttpExceptionFilter } from './shared/interfaces/filters/http-exception.filter';
import { ResponseEnvelopeInterceptor } from './shared/interfaces/interceptors/response-envelope.interceptor';
import { AuditInterceptor } from './shared/interfaces/interceptors/audit.interceptor';

import { HealthModule } from './health/health.module';
import { IdentityModule } from './modules/identity/identity.module';
import { ContentModule } from './modules/content/content.module';
import { ProjectModule } from './modules/project/project.module';
import { ExperienceModule } from './modules/experience/experience.module';
import { InvestorRelationsModule } from './modules/investor-relations/investor-relations.module';
import { LeadCaptureModule } from './modules/lead-capture/lead-capture.module';
import { NotificationModule } from './modules/notification/notification.module';
import { SiteRevalidationModule } from './modules/site-revalidation/site-revalidation.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        configuration,
        databaseConfig,
        redisConfig,
        awsConfig,
        revalidationConfig,
        chatConfig,
      ],
      validate: validateEnv,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: parseInt(process.env.RATE_LIMIT_TTL ?? '60', 10) * 1000,
        limit: parseInt(process.env.RATE_LIMIT_LIMIT ?? '10', 10),
      },
    ]),
    LoggerModule,
    EventBusModule,
    PrismaModule,
    RedisModule,
    S3Module,
    HealthModule,
    IdentityModule,
    ContentModule,
    ProjectModule,
    ExperienceModule,
    InvestorRelationsModule,
    LeadCaptureModule,
    NotificationModule,
    SiteRevalidationModule,
    // Remaining domain modules (Media) are added as the Figma pages that need
    // them are built.
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: ResponseEnvelopeInterceptor },
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}
