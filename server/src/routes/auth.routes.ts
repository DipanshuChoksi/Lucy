import { Router } from 'express';
import passport from 'passport';
import { authenticateToken, googleStrategy } from '../middlewares/auth.middleware';
import { EnvVar, getEnv } from '../constants/env';
import {
  forgotPassword,
  getCsrfToken,
  googleCallback,
  login,
  logout,
  me,
  register,
  resendOtp,
  resetPassword,
  verifyOtp,
} from '../controllers/auth.controller';

const router = Router();


router.post('/register', register);
router.get('/csrf-token', getCsrfToken);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', authenticateToken, me);
router.post('/forgot-password', forgotPassword);
router.post('/resend-otp', resendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/reset-password', resetPassword);

// Configure Google Strategy
passport.use(googleStrategy);

router.get(
  '/google',
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })
);
const frontendUrl = getEnv(EnvVar.FRONTEND_URL, "http://localhost:3000");
router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: frontendUrl ? `${frontendUrl}/login` : 'http://localhost:3000/login' }),
  googleCallback
);

export default router;
