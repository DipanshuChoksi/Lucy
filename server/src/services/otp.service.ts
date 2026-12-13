import crypto from 'crypto';
import Redis from 'ioredis';
import { getRedisConnection } from '../config/redis';

const OTP_TTL_SECONDS = 600; // 10 minutes
const RESEND_COOLDOWN_SECONDS = 60; // 60 seconds
const MAX_ATTEMPTS = 5;

interface StoredOtpData {
  codeHash: string;
  attempts: number;
}

class OtpService {
  private redis: Redis | null = null;

  private getRedis(): Redis {
    if (!this.redis) {
      const conn = getRedisConnection() as {
        url?: string;
        host?: string;
        port?: number;
        password?: string;
      };
      if (conn.url) {
        this.redis = new Redis(conn.url);
      } else {
        this.redis = new Redis({
          host: conn.host || '127.0.0.1',
          port: conn.port || 6379,
          password: conn.password,
        });
      }
    }
    return this.redis;
  }

  private otpKey(email: string): string {
    return `otp:reset:${email.toLowerCase()}`;
  }

  private cooldownKey(email: string): string {
    return `otp:cooldown:${email.toLowerCase()}`;
  }

  private hashOtp(otp: string): string {
    return crypto.createHash('sha256').update(otp).digest('hex');
  }

  /**
   * Generates a 6-digit OTP, stores its SHA-256 hash in Redis with a 10-minute TTL,
   * and sets a 60-second resend cooldown key.
   */
  async generateAndStoreOtp(email: string): Promise<string> {
    const otp = crypto.randomInt(100000, 1000000).toString();
    const data: StoredOtpData = {
      codeHash: this.hashOtp(otp),
      attempts: 0,
    };

    const redis = this.getRedis();
    await redis.set(this.otpKey(email), JSON.stringify(data), 'EX', OTP_TTL_SECONDS);
    await redis.set(this.cooldownKey(email), '1', 'EX', RESEND_COOLDOWN_SECONDS);

    return otp;
  }

  /**
   * Checks if the user is still in the resend cooldown window.
   * Returns 0 if allowed to resend, or remaining seconds if blocked.
   */
  async getResendCooldownRemaining(email: string): Promise<number> {
    const redis = this.getRedis();
    const ttl = await redis.ttl(this.cooldownKey(email));
    return ttl > 0 ? ttl : 0;
  }

  /**
   * Verifies an OTP. When `consume` is true (default), deletes the OTP on success.
   * Tracks failed attempts and invalidates after MAX_ATTEMPTS.
   */
  async verifyOtp(email: string, otp: string, consume = true): Promise<{ valid: boolean; error?: string }> {
    const redis = this.getRedis();
    const key = this.otpKey(email);
    const raw = await redis.get(key);

    if (!raw) {
      return { valid: false, error: 'OTP expired or not found' };
    }

    const data: StoredOtpData = JSON.parse(raw);

    if (data.attempts >= MAX_ATTEMPTS) {
      await redis.del(key);
      return { valid: false, error: 'Too many failed attempts. Please request a new OTP.' };
    }

    const providedHash = this.hashOtp(otp);
    if (providedHash !== data.codeHash) {
      data.attempts += 1;
      if (data.attempts >= MAX_ATTEMPTS) {
        await redis.del(key);
        return { valid: false, error: 'Too many failed attempts. Please request a new OTP.' };
      }
      const ttl = await redis.ttl(key);
      if (ttl > 0) {
        await redis.set(key, JSON.stringify(data), 'EX', ttl);
      }
      return { valid: false, error: 'Invalid OTP' };
    }

    if (consume) {
      await redis.del(key);
    }

    return { valid: true };
  }
}

export const otpService = new OtpService();
