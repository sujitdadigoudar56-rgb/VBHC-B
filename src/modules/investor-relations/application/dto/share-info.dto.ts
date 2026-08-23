import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';
import type { ShareInfoModel } from '../../../../../generated/prisma/models';

export class ShareInfoResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() title: string;
  @ApiPropertyOptional() bseCode: string | null;
  @ApiPropertyOptional() nseCode: string | null;
  @ApiPropertyOptional() isin: string | null;
  @ApiPropertyOptional() registrarName: string | null;
  @ApiPropertyOptional() registrarContact: string | null;

  static fromEntity(entity: ShareInfoModel): ShareInfoResponseDto {
    const dto = new ShareInfoResponseDto();
    dto.id = entity.id;
    dto.title = entity.title;
    dto.bseCode = entity.bseCode;
    dto.nseCode = entity.nseCode;
    dto.isin = entity.isin;
    dto.registrarName = entity.registrarName;
    dto.registrarContact = entity.registrarContact;
    return dto;
  }
}

export class UpsertShareInfoDto {
  @ApiProperty({ example: 'Share Information' })
  @IsString()
  @Length(2, 200)
  title: string;

  @ApiPropertyOptional({ example: '540000' })
  @IsOptional()
  @IsString()
  @Length(1, 20)
  bseCode?: string;

  @ApiPropertyOptional({ example: 'VBHC' })
  @IsOptional()
  @IsString()
  @Length(1, 20)
  nseCode?: string;

  @ApiPropertyOptional({ example: 'INE123H01018' })
  @IsOptional()
  @IsString()
  @Length(12, 12)
  isin?: string;

  @ApiPropertyOptional({ example: 'KFin Technologies Limited' })
  @IsOptional()
  @IsString()
  @Length(2, 200)
  registrarName?: string;

  @ApiPropertyOptional({
    example: 'Karvy Selenium Tower B, Plot 31-32, Gachibowli, Hyderabad 500032',
  })
  @IsOptional()
  @IsString()
  @Length(2, 500)
  registrarContact?: string;
}
