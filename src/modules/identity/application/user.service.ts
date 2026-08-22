import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { UserModel } from '../../../../generated/prisma/models';
import { UserRole } from '../../../../generated/prisma/enums';
import {
  EVENT_PUBLISHER,
  type IEventPublisher,
} from '../../../shared/application/event-bus/event-publisher.interface';
import { PaginatedResult } from '../../../shared/application/pagination/paginated-result';
import { PaginationQueryDto } from '../../../shared/application/pagination/pagination-query.dto';
import {
  type IUserRepository,
  type UpsertVisitorData,
  USER_REPOSITORY,
} from '../domain/user-repository.interface';
import {
  AdminUserCreatedEvent,
  VisitorUserUpsertedEvent,
} from '../domain/events/identity.events';
import { AuthService } from './auth.service';
import { AdminUserResponseDto } from './dto/admin-user-response.dto';
import { CreateAdminUserDto } from './dto/create-admin-user.dto';

@Injectable()
export class UserService {
  constructor(
    @Inject(USER_REPOSITORY) private readonly userRepository: IUserRepository,
    @Inject(EVENT_PUBLISHER) private readonly eventPublisher: IEventPublisher,
  ) {}

  async getUserById(id: string): Promise<UserModel> {
    const user = await this.userRepository.findById(id);
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  /**
   * The ONLY write path into identity.users for a public lead-form submission
   * (Section 4 of the architecture plan). Lead Capture calls this — it never
   * writes to the users table itself.
   */
  async findOrCreateVisitorByEmail(
    data: UpsertVisitorData,
    correlationId?: string,
  ): Promise<UserModel> {
    const user = await this.userRepository.upsertVisitorByEmail(data);
    void this.eventPublisher.publish(
      new VisitorUserUpsertedEvent(
        { userId: user.id, email: user.email },
        correlationId,
      ),
    );
    return user;
  }

  async createAdminUser(
    dto: CreateAdminUserDto,
    correlationId?: string,
  ): Promise<AdminUserResponseDto> {
    const existing = await this.userRepository.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException(
        `A user with email "${dto.email}" already exists`,
      );
    }

    const passwordHash = await AuthService.hashPassword(dto.password);
    const user = await this.userRepository.createAdmin({
      fullName: dto.fullName,
      email: dto.email,
      passwordHash,
      role: dto.role,
    });

    void this.eventPublisher.publish(
      new AdminUserCreatedEvent(
        { userId: user.id, email: user.email, role: user.role },
        correlationId,
      ),
    );

    return AdminUserResponseDto.fromEntity(user);
  }

  async assignRole(id: string, role: UserRole): Promise<AdminUserResponseDto> {
    await this.getUserById(id); // 404s if missing
    const user = await this.userRepository.updateRole(id, role);
    return AdminUserResponseDto.fromEntity(user);
  }

  async listAdmins(
    pagination: PaginationQueryDto,
  ): Promise<PaginatedResult<AdminUserResponseDto>> {
    const result = await this.userRepository.listAdmins(pagination);
    return PaginatedResult.create(
      result.items.map((user) => AdminUserResponseDto.fromEntity(user)),
      result.meta.total,
      result.meta.page,
      result.meta.limit,
    );
  }
}
