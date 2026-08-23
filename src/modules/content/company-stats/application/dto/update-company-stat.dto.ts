import { PartialType } from '@nestjs/swagger';
import { CreateCompanyStatDto } from './create-company-stat.dto';

export class UpdateCompanyStatDto extends PartialType(CreateCompanyStatDto) {}
