import { Controller, Get, VERSION_NEUTRAL } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { HealthCheck, HealthCheckService } from '@nestjs/terminus';
import { Public } from '../shared/interfaces/decorators/public.decorator';
import { PrismaService } from '../shared/infrastructure/prisma/prisma.service';
import { RedisService } from '../shared/infrastructure/redis/redis.service';

/**
 * Liveness/readiness endpoints (Section 5/15 of the architecture plan). Version-
 * neutral and excluded from the /api global prefix (see main.ts) — orchestrators
 * (ALB/ECS/K8s-style health checks) expect a plain, stable, unversioned path.
 */
@ApiTags('health')
@Controller({ path: 'health', version: VERSION_NEUTRAL })
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Public()
  @Get('live')
  live(): { status: 'ok' } {
    return { status: 'ok' };
  }

  @Public()
  @Get('ready')
  @HealthCheck()
  ready() {
    return this.health.check([
      async () => ({
        postgres: { status: (await this.prisma.isHealthy()) ? 'up' : 'down' },
      }),
      async () => ({
        redis: { status: (await this.redis.isHealthy()) ? 'up' : 'down' },
      }),
    ]);
  }
}
