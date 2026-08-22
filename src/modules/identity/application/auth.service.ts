import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, type JwtSignOptions } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UserRole } from '../../../../generated/prisma/enums';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../shared/application/event-bus/event-publisher.interface';
import {
  type IUserRepository,
  USER_REPOSITORY,
} from '../domain/user-repository.interface';
import {
  AdminLoginFailedEvent,
  AdminLoginSucceededEvent,
} from '../domain/events/identity.events';
import { AdminUserResponseDto } from './dto/admin-user-response.dto';
import { LoginResponseDto } from './dto/login-response.dto';

const BCRYPT_SALT_ROUNDS = 12;
const NON_LOGIN_ROLES: UserRole[] = [UserRole.VISITOR];

export interface RefreshPayload {
  sub: string;
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @Inject(EVENT_PUBLISHER) private readonly eventPublisher: IEventPublisher,
  ) {}

  static async hashPassword(plainPassword: string): Promise<string> {
    return bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS);
  }

  async authenticateAdmin(
    email: string,
    password: string,
    correlationId?: string,
  ): Promise<{ response: LoginResponseDto; refreshToken: string }> {
    const user = await this.userRepository.findByEmail(email);
    const isLoginableRole = !!user && !NON_LOGIN_ROLES.includes(user.role);
    const passwordMatches =
      isLoginableRole && user?.passwordHash
        ? await bcrypt.compare(password, user.passwordHash)
        : false;

    if (!user || !isLoginableRole || !user.isActive || !passwordMatches) {
      void this.eventPublisher.publish(
        new AdminLoginFailedEvent({ email }, correlationId),
      );
      throw new UnauthorizedException('Invalid email or password');
    }

    const { accessToken, refreshToken, expiresIn } = this.issueTokens(
      user.id,
      user.email,
      user.role,
    );

    void this.eventPublisher.publish(
      new AdminLoginSucceededEvent(
        { userId: user.id, email: user.email },
        correlationId,
      ),
    );

    return {
      response: {
        accessToken,
        expiresIn,
        user: AdminUserResponseDto.fromEntity(user),
      },
      refreshToken,
    };
  }

  async refreshAccessToken(
    refreshToken: string,
  ): Promise<{ response: LoginResponseDto; refreshToken: string }> {
    let payload: RefreshPayload;
    try {
      payload = await this.jwtService.verifyAsync<RefreshPayload>(
        refreshToken,
        {
          secret: this.configService.get<string>('jwt.refreshSecret'),
        },
      );
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.userRepository.findById(payload.sub);
    if (!user || !user.isActive || NON_LOGIN_ROLES.includes(user.role)) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const tokens = this.issueTokens(user.id, user.email, user.role);
    return {
      response: {
        accessToken: tokens.accessToken,
        expiresIn: tokens.expiresIn,
        user: AdminUserResponseDto.fromEntity(user),
      },
      refreshToken: tokens.refreshToken,
    };
  }

  private issueTokens(
    userId: string,
    email: string,
    role: UserRole,
  ): { accessToken: string; refreshToken: string; expiresIn: string } {
    // ConfigService.get<string>() can't statically prove it returns jsonwebtoken's
    // `StringValue` duration-literal type — the value is a validated duration
    // string at runtime (env.validation.ts), so this cast is safe.
    const accessExpiresIn = this.configService.get<string>(
      'jwt.accessExpiresIn',
      '15m',
    ) as JwtSignOptions['expiresIn'];
    const refreshExpiresIn = this.configService.get<string>(
      'jwt.refreshExpiresIn',
      '7d',
    ) as JwtSignOptions['expiresIn'];

    const accessToken = this.jwtService.sign(
      { sub: userId, email, role },
      {
        secret: this.configService.get<string>('jwt.accessSecret'),
        expiresIn: accessExpiresIn,
      },
    );
    const refreshToken = this.jwtService.sign(
      { sub: userId },
      {
        secret: this.configService.get<string>('jwt.refreshSecret'),
        expiresIn: refreshExpiresIn,
      },
    );
    return { accessToken, refreshToken, expiresIn: String(accessExpiresIn) };
  }
}
