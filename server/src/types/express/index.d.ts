import { User as PrismaUser } from '@prisma/client';

declare global {
  namespace Express {
    // Extends Passport's Express.User with Prisma's User model
    interface User extends PrismaUser {}
  }
}

