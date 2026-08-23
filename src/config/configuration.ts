/**
 * Typed, namespaced view over process.env, consumed via ConfigService.get<T>('namespace.key').
 * Raw env access (process.env.X) should not appear outside this file and env.validation.ts.
 */
export default () => ({
  app: {
    env: process.env.NODE_ENV ?? 'development',
    port: parseInt(process.env.PORT ?? '4000', 10),
    url: process.env.APP_URL ?? 'http://localhost:4000',
    corsOrigin: (process.env.CORS_ORIGIN ?? 'http://localhost:3000')
      .split(',')
      .map((origin) => origin.trim()),
  },
  database: {
    url: process.env.DATABASE_URL,
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  },
  aws: {
    region: process.env.AWS_REGION ?? 'ap-south-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || undefined,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || undefined,
    s3: {
      endpoint: process.env.AWS_S3_ENDPOINT || undefined,
      bucketMedia: process.env.AWS_S3_BUCKET_MEDIA ?? 'vbhc-media',
      forcePathStyle: Boolean(process.env.AWS_S3_ENDPOINT),
    },
    sqs: {
      endpoint: process.env.AWS_SQS_ENDPOINT || undefined,
      mediaQueueUrl: process.env.AWS_SQS_MEDIA_QUEUE_URL || undefined,
    },
    cloudFrontDomain: process.env.CLOUDFRONT_DOMAIN || undefined,
  },
  smtp: {
    host: process.env.SMTP_HOST ?? 'localhost',
    port: parseInt(process.env.SMTP_PORT ?? '1025', 10),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER || undefined,
    password: process.env.SMTP_PASSWORD || undefined,
    from: process.env.SMTP_FROM ?? 'VBHC <no-reply@vbhc.com>',
    salesTeamAlertEmail: process.env.SALES_TEAM_ALERT_EMAIL ?? 'sales@vbhc.com',
  },
  rateLimit: {
    ttl: parseInt(process.env.RATE_LIMIT_TTL ?? '60', 10),
    limit: parseInt(process.env.RATE_LIMIT_LIMIT ?? '10', 10),
  },
  log: {
    level: process.env.LOG_LEVEL ?? 'info',
  },
  revalidation: {
    webhookUrl: process.env.FRONTEND_REVALIDATE_URL || undefined,
    secret: process.env.REVALIDATE_SECRET || undefined,
    timeoutMs: parseInt(process.env.REVALIDATE_TIMEOUT_MS ?? '5000', 10),
  },
});
