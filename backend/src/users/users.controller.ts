import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CompleteOnboardingDto } from './dto/complete-onboarding.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo usuario' })
  create(@Body() createUserDto: CreateUserDto, @Request() req) {
    const clubId = req.user?.clubId;
    return this.usersService.create(createUserDto, clubId);
  }

  @Get()
  @ApiOperation({ summary: 'Obtener todos los usuarios' })
  findAll(@Request() req) {
    const clubId = req.user?.clubId;
    return this.usersService.findAll(clubId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener usuario por ID' })
  findOne(@Param('id') id: string, @Request() req) {
    const clubId = req.user?.clubId;
    return this.usersService.findOne(+id, clubId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar usuario' })
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto, @Request() req) {
    const clubId = req.user?.clubId;
    return this.usersService.update(+id, updateUserDto, clubId);
  }

  @Post(':id/complete-onboarding')
  @ApiOperation({ summary: 'Completar proceso de onboarding del usuario' })
  completeOnboarding(
    @Param('id') id: string, 
    @Body() completeOnboardingDto: CompleteOnboardingDto,
    @Request() req
  ) {
    const clubId = req.user?.clubId;
    return this.usersService.completeOnboarding(+id, completeOnboardingDto, clubId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar usuario' })
  remove(@Param('id') id: string, @Request() req) {
    const clubId = req.user?.clubId;
    return this.usersService.remove(+id, clubId);
  }
}
