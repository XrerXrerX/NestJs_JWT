import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { PrismaService } from '../../prisma/prisma.service.js';
import * as bcrypt from 'bcrypt';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly prisma: PrismaService) {
    super({
      usernameField: 'username',
      passwordField: 'password',
      session: false,
    });
  }

  async validate(username: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { username } });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const logbase = await this.prisma.userLogbase.findUnique({
      where: { iduser: user.iduser },
    });
    if (!logbase) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(password, logbase.password_hash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    // Remove 'role' from the returned object since 'user' does not have a 'role' property
    return { iduser: user.iduser, username: user.username };
  }
}
