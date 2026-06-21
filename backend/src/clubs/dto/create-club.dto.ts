import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEmail, IsNumber, IsBoolean } from 'class-validator';

export class CreateClubDto {
  @ApiProperty({ description: 'Nombre del club' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Descripción del club', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: 'Ubicación del club', required: false })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiProperty({ description: 'Dirección física del club', required: false })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty({ description: 'Teléfono de contacto', required: false })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ description: 'Email de contacto', required: false })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ description: 'URL del logo del club', required: false })
  @IsString()
  @IsOptional()
  logo?: string;

  @ApiProperty({ description: 'Año de fundación', required: false })
  @IsNumber()
  @IsOptional()
  foundedYear?: number;

  @ApiProperty({ description: 'Colores del club', required: false })
  @IsString()
  @IsOptional()
  colors?: string;

  @ApiProperty({ description: 'Estado activo/inactivo', required: false, default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
