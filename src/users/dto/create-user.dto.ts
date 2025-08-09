import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(50)
  username: string;

  @IsEmail()
  @IsNotEmpty()
  mail: string;

  // disimpan sebagai hash pada tabel UserLogbase
  @IsString()
  @IsNotEmpty()
  @MinLength(6)
  @MaxLength(100)
  password: string;

  // ikut ejaan body & tabel Referral: "refferal"
  @IsOptional()
  @IsString()
  @MaxLength(50)
  refferal?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  balance?: number;

  // tambahkan ini supaya whitelist gak tolak
  @IsOptional() @IsBoolean() is_verified?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  namabank?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  nama_rekening?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  rekening?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  number_phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  groupdp?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  groupwd?: string;
}
