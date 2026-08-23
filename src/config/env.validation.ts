import { plainToInstance, Transform, Type } from 'class-transformer';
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
 * Parses an env var into a real boolean.
 *
 * REQUIRED for every boolean env var: `enableImplicitConversion` coerces via
 * Boolean(value), and `Boolean('false') === true`, so the string "false" would
 * silently validate as `true`. Because the validated object is merged back over
 * process.env, that wrong value then propagates to every config factory —
 * silently flipping flags like SMTP_SECURE on. Only the literal strings
 * "true"/"1" are truthy here; "false"/"0"/empty are false.
 */
function ToBoolean() {
  return Transform(({ value }: { value: unknown }) => {
    if (typeof value === 'boolean') return value;
    if (typeof value !== 'string') return value;
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true' || normalized === '1') return true;
    if (normalized === 'false' || normalized === '0' || normalized === '')
      return false;
    return value; // leave anything unexpected for @IsBoolean() to reject
  });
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

  @Type(() => Number)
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

  @Type(() => Number)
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

  @Type(() => Number)
  @IsInt()
  SMTP_PORT: number;

  @ToBoolean()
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

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  RATE_LIMIT_TTL: number = 60;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  RATE_LIMIT_LIMIT: number = 10;

  @IsString()
  @IsOptional()
  LOG_LEVEL: string = 'info';

  // All optional: with these unset the site simply falls back to time-based
  // ISR, which is the correct behaviour for local dev and tests.
  @IsUrl({ require_tld: false })
  @IsOptional()
  FRONTEND_REVALIDATE_URL?: string;

  @IsString()
  @IsOptional()
  REVALIDATE_SECRET?: string;

  @Type(() => Number)
  @IsInt()
  @Min(100)
  @IsOptional()
  REVALIDATE_TIMEOUT_MS: number = 5000;
}

export function validateEnv(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const validatedConfig = plainToInstance(EnvironmentVariables, config);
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
