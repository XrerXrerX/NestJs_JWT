import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';
import { Role, Roles } from './decorators/roles.decorator';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { AuthGuard } from '@nestjs/passport';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @HttpCode(200)
  @UseGuards(AuthGuard('local'))
  @Post('login')
  async login(@Req() req: any) {
    // req.user diisi LocalStrategy.validate
    return this.authService.issueTokens(req.user);
  }

  @Public()
  @HttpCode(200)
  @UseGuards(AuthGuard('jwt-refresh'))
  @Post('refresh')
  async refresh(@Req() req: any) {
    return this.authService.issueTokens(req.user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.PLAYER, Role.ADMIN)
  @HttpCode(200)
  @Post('logout')
  async logout(@Req() req: any) {
    await this.authService.revokeRefreshToken(req.user.iduser);
    return { success: true };
  }
}
