import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromBodyField('refresh_token'),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret',
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: any) {
    const refreshToken = req.body?.refresh_token as string | undefined;
    if (!refreshToken) throw new UnauthorizedException('Missing refresh token');

    // revoke check via UserAuth.tokenrefresh
    const auth = await this.prisma.userAuth.findUnique({
      where: { iduser: payload.sub },
    });
    if (!auth || !auth.tokenrefresh)
      throw new UnauthorizedException('Token revoked');
    if (auth.tokenrefresh !== refreshToken)
      throw new UnauthorizedException('Invalid refresh token');

    return {
      iduser: payload.sub,
      username: payload.username,
      role: payload.role,
    };
  }
}
