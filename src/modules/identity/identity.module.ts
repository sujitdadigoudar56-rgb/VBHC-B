import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, type JwtSignOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { JwtAuthGuard } from '../../shared/interfaces/guards/jwt-auth.guard';
import { RolesGuard } from '../../shared/interfaces/guards/roles.guard';

import { USER_REPOSITORY } from './domain/user-repository.interface';
import { PrismaUserRepository } from './infrastructure/prisma-user.repository';
import { JwtStrategy } from './infrastructure/jwt.strategy';
import { AuthService } from './application/auth.service';
import { UserService } from './application/user.service';
import { AuthController } from './api/auth.controller';
import { UsersController } from './api/users.controller';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('jwt.accessSecret'),
        signOptions: {
          // See the comment on AuthService.issueTokens — env-sourced duration string,
          // validated at boot by env.validation.ts.
          expiresIn: configService.get<string>(
            'jwt.accessExpiresIn',
            '15m',
          ) as JwtSignOptions['expiresIn'],
        },
      }),
    }),
  ],
  controllers: [AuthController, UsersController],
  providers: [
    { provide: USER_REPOSITORY, useClass: PrismaUserRepository },
    JwtStrategy,
    AuthService,
    UserService,
    // Registered here (not shared kernel) since these guards depend on the 'jwt'
    // passport strategy this module owns — see Section 8 RBAC model.
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
  exports: [UserService, USER_REPOSITORY],
})
export class IdentityModule {}
