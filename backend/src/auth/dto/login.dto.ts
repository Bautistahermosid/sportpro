import { IsString, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'ct' })
  @IsString()
  @IsNotEmpty()
  username: string;

  @ApiProperty({ example: 'ct123' })
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}
