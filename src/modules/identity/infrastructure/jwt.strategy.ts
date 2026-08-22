import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthenticatedUser } from '../../../shared/interfaces/decorators/current-user.decorator';
import {
  type IUserRepository,
  USER_REPOSITORY,
} from '../domain/user-repository.interface';

export interface JwtAccessPayload {
  sub: string;
  email: string;
  role: string;
}

/**
 * Validates the admin access token on every guarded request and attaches the
 * result to request.user (read by @CurrentUser() / RolesGuard). Only the
 * access-token secret is registered here — refresh tokens are verified
 * explicitly inside AuthService.refreshToken(), not via a passport strategy,
 * since a refresh only ever happens against the one /admin/auth/refresh route.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.accessSecret') as string,
    });
  }

  async validate(payload: JwtAccessPayload): Promise<AuthenticatedUser> {
    const user = await this.userRepository.findById(payload.sub);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid or inactive account');
    }
    return { id: user.id, email: user.email, role: user.role };
  }
}
