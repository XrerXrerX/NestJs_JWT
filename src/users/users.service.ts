import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from './../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    const { username, mail, password, refferal, rekening, namabank, ...rest } =
      dto;

    // cek duplikat
    const [existU, existE] = await Promise.all([
      // Cek username
      this.prisma.user.findUnique({ where: { username } }),

      // Cek email
      this.prisma.user.findUnique({ where: { mail } }),
    ]);

    // Kalau username sudah ada → tolak
    if (existU) throw new BadRequestException('Username sudah dipakai');

    // Kalau email sudah ada → tolak
    if (existE) throw new BadRequestException('Email sudah dipakai');

    // ================================
    // Validasi rekening:
    // - E-wallet (dana/gopay/link): rekening harus unik per e-wallet (boleh sama antar e-wallet berbeda)
    // - Bank lain: rekening harus unik global
    const bankNameNormalized = (namabank ?? '').trim().toLowerCase();
    const isEwallet = new Set(['dana', 'gopay', 'link']).has(
      bankNameNormalized,
    );
    if (rekening && rekening.trim().length > 0) {
      if (isEwallet) {
        const existSameWallet = await this.prisma.user.findFirst({
          where: {
            rekening,
            namabank: { equals: namabank ?? '', mode: 'insensitive' },
          },
        });
        if (existSameWallet) {
          throw new BadRequestException(
            'Nomor rekening untuk e-wallet tersebut sudah digunakan',
          );
        }
      } else {
        const existRekening = await this.prisma.user.findFirst({
          where: { rekening },
        });
        if (existRekening) {
          throw new BadRequestException('Nomor rekening sudah digunakan');
        }
      }
    }

    const password_hash = await bcrypt.hash(password, 12);

    // transaksi biar atomic
    const result = await this.prisma.$transaction(async (tx) => {
      // 1) create USER
      const user = await tx.user.create({
        data: {
          username,
          mail,
          rekening,
          namabank,
          ...rest, // balance, nohp, dst (opsional)
        },
        select: { iduser: true, username: true, mail: true },
      });

      // 2) create USER_LOGBASE (simpan hash password)
      await tx.userLogbase.create({
        data: {
          iduser: user.iduser,
          username: user.username,
          password_hash,
        },
      });

      // 3) create USER_AUTH (hanya referensi iduser; tokenrefresh kosong dulu)
      await tx.userAuth.create({
        data: {
          iduser: user.iduser,
          tokenrefresh: null,
        },
      });

      // 4) jika ada refferal di body → catat ke Referral
      if (refferal && refferal.trim().length > 0) {
        await tx.referral.create({
          data: {
            iduser: user.iduser,
            refferal, // nama field mengikuti skema (2x f)
            commision: 0,
            id_transaction: null,
          },
        });
      }

      // return payload tanpa info sensitif
      return user;
    });

    return result;
  }
  findAll() {
    return `This action returns all users`;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }

  async getInfoByIduser(iduser: number) {
    const user = await this.prisma.user.findUnique({
      where: { iduser },
      select: {
        iduser: true,
        username: true,
        is_verified: true,
        groupdp: true,
        groupwd: true,
        referral: true,
      },
    });
    if (!user) return null;
    const { referral, ...rest } = user;
    return { ...rest, refferal: referral };
  }
}
