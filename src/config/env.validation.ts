import { plainToInstance } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
  validateSync,
} from 'class-validator';

enum Environment {
  Development = 'development',
  Test = 'test',
  Production = 'production',
}

/**
 * Every environment variable the application reads MUST be declared here.
 * `main.ts` calls `validateEnv` before the Nest application is created so the
 * process fails fast with a readable error instead of surfacing undefined
 * config deep inside a request handler.
 */
class EnvironmentVariables {
  @IsIn(Object.values(Environment))
  @IsOptional()
  NODE_ENV: Environment = Environment.Development;

  @IsInt()
  @Min(1)
  @Max(65535)
  @IsOptional()
  PORT: number = 4000;

  @IsUrl({ require_tld: false })
  @IsOptional()
  APP_URL?: string;

  @IsString()
  CORS_ORIGIN: string;

  @IsString()
  DATABASE_URL: string;

  @IsString()
  REDIS_HOST: string;

  @IsInt()
  REDIS_PORT: number;

  @IsString()
  @IsOptional()
  REDIS_PASSWORD?: string;

  @IsString()
  JWT_ACCESS_SECRET: string;

  @IsString()
  @IsOptional()
  JWT_ACCESS_EXPIRES_IN: string = '15m';

  @IsString()
  JWT_REFRESH_SECRET: string;

  @IsString()
  @IsOptional()
  JWT_REFRESH_EXPIRES_IN: string = '7d';

  @IsString()
  AWS_REGION: string;

  @IsString()
  @IsOptional()
  AWS_ACCESS_KEY_ID?: string;

  @IsString()
  @IsOptional()
  AWS_SECRET_ACCESS_KEY?: string;

  @IsString()
  @IsOptional()
  AWS_S3_ENDPOINT?: string;

  @IsString()
  AWS_S3_BUCKET_MEDIA: string;

  @IsString()
  @IsOptional()
  AWS_SQS_ENDPOINT?: string;

  @IsString()
  @IsOptional()
  AWS_SQS_MEDIA_QUEUE_URL?: string;

  @IsString()
  @IsOptional()
  CLOUDFRONT_DOMAIN?: string;

  @IsString()
  SMTP_HOST: string;

  @IsInt()
  SMTP_PORT: number;

  @IsBoolean()
  @IsOptional()
  SMTP_SECURE: boolean = false;

  @IsString()
  @IsOptional()
  SMTP_USER?: string;

  @IsString()
  @IsOptional()
  SMTP_PASSWORD?: string;

  @IsString()
  SMTP_FROM: string;

  @IsString()
  SALES_TEAM_ALERT_EMAIL: string;

  @IsInt()
  @IsOptional()
  RATE_LIMIT_TTL: number = 60;

  @IsInt()
  @IsOptional()
  RATE_LIMIT_LIMIT: number = 10;

  @IsString()
  @IsOptional()
  LOG_LEVEL: string = 'info';
}

export function validateEnv(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    const formatted = errors
      .map((error) => Object.values(error.constraints ?? {}).join(', '))
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${formatted}`);
  }

  return validatedConfig;
}
