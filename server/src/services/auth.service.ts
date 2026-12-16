import { prisma } from '../lib/prisma';
import argon2 from 'argon2';
import { HttpStatus } from '../constants/http-status';

export class AuthService {
  async findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async findUserById(id: number) {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  async registerUser(email: string, password: string) {
    const existingUser = await this.findUserByEmail(email);
    if (existingUser) {
      const error: any = new Error('User already exists');
      error.statusCode = HttpStatus.CONFLICT;
      throw error;
    }

    const passwordHash = await argon2.hash(password);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
      },
    });

    return user;
  }

  async loginUser(email: string, password: string) {
    const user = await this.findUserByEmail(email);
    if (!user || !user.passwordHash) {
      const error: any = new Error('Invalid credentials');
      error.statusCode = HttpStatus.UNAUTHORIZED;
      throw error;
    }

    const isValid = await argon2.verify(user.passwordHash, password);
    if (!isValid) {
      const error: any = new Error('Invalid credentials');
      error.statusCode = HttpStatus.UNAUTHORIZED;
      throw error;
    }

    return user;
  }

  async updatePassword(email: string, newPassword: string) {
    const passwordHash = await argon2.hash(newPassword);
    return prisma.user.update({
      where: { email },
      data: { passwordHash },
    });
  }
}

export const authService = new AuthService();

