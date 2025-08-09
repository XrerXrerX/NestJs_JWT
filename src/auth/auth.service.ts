import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async issueTokens(user: { iduser: number; username: string; role: string }) {
    const payload = {
      sub: user.iduser,
      username: user.username,
      role: user.role,
    };
    const access_token = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET || 'dev_access_secret',
      expiresIn: '15m',
    });
    const refresh_token = await this.jwtService.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret',
      expiresIn: '7d',
    });

    await this.prisma.userAuth.update({
      where: { iduser: user.iduser },
      data: { tokenrefresh: refresh_token },
    });

    return { access_token, refresh_token };
  }

  async validateUser(username: string, password: string) {
    // Dipakai oleh LocalAuthGuard jika diperlukan di controller
    throw new UnauthorizedException('Use LocalStrategy validate directly');
  }

  async revokeRefreshToken(iduser: number) {
    await this.prisma.userAuth.update({
      where: { iduser },
      data: { tokenrefresh: null },
    });
  }
}
