import { Request, Response, NextFunction } from 'express';
import { EnvVar, getEnv } from '../constants/env';
import { HttpStatus } from '../constants/http-status';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';


export function getJwtSecret(): string {
  const jwtSecretKey = getEnv(EnvVar.JWT_SECRET_KEY);
  if (jwtSecretKey) return jwtSecretKey;

  return "This-is-top-secret";
}

export const authenticateToken = async (req: Request, res: Response, next: NextFunction) => {
  const token = req.cookies['auth_token'];
  if (!token) return res.status(HttpStatus.UNAUTHORIZED).json({ error: 'Authentication required' });

  try {
    const payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] }) as { userId: number };
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) {
      return res.status(HttpStatus.UNAUTHORIZED).json({ error: 'User not found' });
    }

    // Attach user to request
    (req as any).user = user;
    next();
  } catch (err) {
    return res.status(HttpStatus.FORBIDDEN).json({ error: 'Invalid or expired token' });
  }
};


export const googleStrategy = new GoogleStrategy(
  {
    clientID: getEnv(EnvVar.GOOGLE_CLIENT_ID),
    clientSecret: getEnv(EnvVar.GOOGLE_CLIENT_SECRET),
    callbackURL: '/api/auth/google/callback',
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails?.[0].value;
      if (!email) {
        return done(new Error('No email found from Google profile'), undefined);
      }

      let user = await prisma.user.findUnique({ where: { email } });
      if (!user) {
        user = await prisma.user.create({
          data: {
            email,
            googleId: profile.id,
          },
        });
      } else if (!user.googleId) {
        // Link Google account
        user = await prisma.user.update({
          where: { email },
          data: { googleId: profile.id },
        });
      }

      done(null, user);
    } catch (err) {
      done(err, undefined);
    }
  }
)