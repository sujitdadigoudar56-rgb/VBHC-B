import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../../../../generated/prisma/enums';
import { Audited } from '../../../../shared/interfaces/decorators/audited.decorator';
import { Public } from '../../../../shared/interfaces/decorators/public.decorator';
import { Roles } from '../../../../shared/interfaces/decorators/roles.decorator';
import { TestimonialService } from '../application/testimonial.service';
import {
  CreateTestimonialDto,
  ListTestimonialsQueryDto,
  TestimonialResponseDto,
  UpdateTestimonialDto,
} from '../application/dto/testimonial.dto';

@ApiTags('testimonials')
@Controller('testimonials')
export class TestimonialsController {
  constructor(private readonly service: TestimonialService) {}

  @Public()
  @Get()
  list(
    @Query() query: ListTestimonialsQueryDto,
  ): Promise<TestimonialResponseDto[]> {
    return this.service.list(query);
  }
}

@ApiTags('admin-testimonials')
@ApiBearerAuth()
@Roles(UserRole.CONTENT_ADMIN)
@Controller('admin/testimonials')
export class AdminTestimonialsController {
  constructor(private readonly service: TestimonialService) {}

  @Get()
  list(
    @Query() query: ListTestimonialsQueryDto,
  ): Promise<TestimonialResponseDto[]> {
    return this.service.list(query);
  }

  @Post()
  @Audited({ action: 'testimonial.create', entityType: 'Testimonial' })
  create(@Body() dto: CreateTestimonialDto): Promise<TestimonialResponseDto> {
    return this.service.create(dto);
  }

  @Patch(':id')
  @Audited({ action: 'testimonial.update', entityType: 'Testimonial' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTestimonialDto,
  ): Promise<TestimonialResponseDto> {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @Audited({ action: 'testimonial.delete', entityType: 'Testimonial' })
  delete(@Param('id') id: string): Promise<void> {
    return this.service.delete(id);
  }
}
