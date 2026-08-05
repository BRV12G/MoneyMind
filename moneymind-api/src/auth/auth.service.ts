import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  private toAuthResponse(user: { id: string; email: string; name: string }) {
    const token = this.jwt.sign({ sub: user.id, email: user.email });
    return {
      accessToken: token,
      user: { id: user.id, email: user.email, name: user.name },
    };
  }

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const hashed = await bcrypt.hash(dto.password, 10);

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        password: hashed,
      },
    });

    // Seed a few sensible default categories and accounts. Financial periods
    // are created manually because salary dates can vary month to month.
    await this.seedDefaults(user.id);

    return this.toAuthResponse(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user) throw new UnauthorizedException('Invalid email or password');

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) throw new UnauthorizedException('Invalid email or password');

    return this.toAuthResponse(user);
  }

  // Logout is stateless (JWT) — client just discards the token. Exposed as
  // an endpoint so the frontend has a symmetric call, and to leave room for
  // a future refresh-token / blocklist implementation.
  async logout() {
    return { success: true };
  }

  async forgotPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });
    // Always return success so we don't leak which emails are registered.
    if (!user) return { success: true };

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes

    await this.prisma.user.update({
      where: { id: user.id },
      data: { resetToken: token, resetTokenExpiry: expiry },
    });

    // TODO: wire up an email provider (Resend/SendGrid) to actually send
    // this link. For now the token is returned so it can be used directly
    // in local development.
    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    return { success: true, devResetLink: resetLink };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.prisma.user.findFirst({
      where: { resetToken: token, resetTokenExpiry: { gt: new Date() } },
    });
    if (!user) throw new UnauthorizedException('Reset link is invalid or expired');

    const hashed = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { password: hashed, resetToken: null, resetTokenExpiry: null },
    });

    return { success: true };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    if (dto.email) {
      const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
      if (existing && existing.id !== userId) {
        throw new ConflictException('An account with this email already exists');
      }
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        name: dto.name,
        email: dto.email,
      },
      select: { id: true, email: true, name: true },
    });

    return { user };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const valid = await bcrypt.compare(currentPassword, user.password);
    if (!valid) throw new UnauthorizedException('Current password is incorrect');

    const hashed = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashed },
    });

    return { success: true };
  }

  private async seedDefaults(userId: string) {
    await this.prisma.category.createMany({
      data: [
        { userId, name: 'Salary', type: 'INCOME', color: '#22C55E', icon: 'banknote' },
        { userId, name: 'Freelancing', type: 'INCOME', color: '#14B8A6', icon: 'laptop' },
        { userId, name: 'Gift', type: 'INCOME', color: '#EAB308', icon: 'gift' },
        { userId, name: 'Interest', type: 'INCOME', color: '#06B6D4', icon: 'percent' },
        { userId, name: 'Other Income', type: 'INCOME', color: '#84CC16', icon: 'plus-circle' },

        { userId, name: 'Rent', type: 'EXPENSE', color: '#EF4444', icon: 'home' },
        { userId, name: 'Food', type: 'EXPENSE', color: '#F97316', icon: 'utensils' },
        { userId, name: 'Travel', type: 'EXPENSE', color: '#3B82F6', icon: 'car' },
        { userId, name: 'Shopping', type: 'EXPENSE', color: '#EC4899', icon: 'shopping-bag' },
        { userId, name: 'SIP', type: 'EXPENSE', color: '#8B5CF6', icon: 'trending-up' },
        { userId, name: 'Bills & Utilities', type: 'EXPENSE', color: '#F59E0B', icon: 'receipt' },
        { userId, name: 'Other', type: 'EXPENSE', color: '#64748B', icon: 'more-horizontal' },
      ],
    });

    await this.prisma.bank.createMany({
      data: [
        { userId, name: 'Cash', type: 'CASH', color: '#22C55E', icon: 'wallet' },
        { userId, name: 'Savings', type: 'SAVINGS', color: '#6366F1', icon: 'piggy-bank' },
        { userId, name: 'Investments', type: 'INVESTMENT' as any, color: '#8B5CF6', icon: 'trending-up' },
        { userId, name: 'Goals', type: 'GOAL' as any, color: '#F59E0B', icon: 'target' },
      ],
    });
  }
}
