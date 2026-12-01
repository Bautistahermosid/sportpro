import { Controller, Post, Body, UseGuards, Get, Request, NotFoundException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterClubDto } from './dto/register-club.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Iniciar sesión' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('register-club')
  @ApiOperation({ summary: 'Registrar nuevo club y administrador principal' })
  async registerClub(@Body() registerClubDto: RegisterClubDto) {
    return this.authService.registerClub(registerClubDto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener perfil del usuario autenticado' })
  getProfile(@Request() req) {
    return req.user;
  }

  @Post('init-users')
  @ApiOperation({ summary: 'Crear usuarios por defecto (solo desarrollo)' })
  async initUsers() {
    // Crea cuentas con contraseñas conocidas: en producción no debe existir.
    if (process.env.NODE_ENV === 'production') {
      throw new NotFoundException();
    }
    await this.authService.createDefaultUsers();
    return { message: 'Usuarios por defecto creados exitosamente' };
  }
}
