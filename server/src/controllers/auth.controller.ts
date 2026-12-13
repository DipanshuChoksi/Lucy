import { Request, Response } from "express";
import { generateToken } from "../middlewares/csrf.middleware";
import { setTokenCookie } from "../utils/auth.util";
import { authService } from "../services/auth.service";
import { otpService } from "../services/otp.service";
import { emailService } from "../services/email.service";
import {
  validateRegisterInput,
  validateLoginInput,
  validateForgotPasswordInput,
  validateVerifyOtpInput,
  validateResetPasswordInput,
} from "../validators/auth.validator";
import { sendSuccess } from "../utils/response.util";
import { asyncHandler } from "../utils/async-handler.util";
import { AppError } from "../errors/app-error";

export const getCsrfToken = (req: Request, res: Response) => {
  const token = generateToken(req, res);
  return sendSuccess(res, { csrfToken: token });
};

export const register = asyncHandler(async (req: Request, res: Response) => {
  const validation = validateRegisterInput(req.body);
  if (!validation.isValid) {
    throw new AppError(validation.error || "Invalid input", 400);
  }

  const { email, password } = req.body as { email: string; password: string };
  const user = await authService.registerUser(email, password);

  setTokenCookie(res, user.id);
  return sendSuccess(
    res,
    { id: user.id, email: user.email },
    "User registered successfully",
    201
  );
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const validation = validateLoginInput(req.body);
  if (!validation.isValid) {
    throw new AppError(validation.error || "Invalid input", 400);
  }

  const { email, password } = req.body as { email: string; password: string };
  const user = await authService.loginUser(email, password);

  setTokenCookie(res, user.id);
  return sendSuccess(
    res,
    { id: user.id, email: user.email },
    "Login successful"
  );
});

export const googleCallback = (req: Request, res: Response) => {
  const user = req.user;
  if (user?.id) {
    setTokenCookie(res, user.id);
    res.redirect(process.env.FRONTEND_URL || "http://localhost:3000");
  } else {
    res.redirect(
      process.env.FRONTEND_URL
        ? `${process.env.FRONTEND_URL}/login`
        : "http://localhost:3000/login"
    );
  }
};

export const logout = (_req: Request, res: Response) => {
  res.clearCookie("auth_token");
  return sendSuccess(res, null, "Logged out");
};

export const me = (req: Request, res: Response) => {
  const user = req.user;
  if (!user) {
    throw new AppError("Unauthorized", 401);
  }

  return sendSuccess(res, {
    id: user.id,
    email: user.email,
  });
};

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const validation = validateForgotPasswordInput(req.body);
  if (!validation.isValid) {
    throw new AppError(validation.error || "Invalid input", 400);
  }

  const email = (req.body.email as string).trim().toLowerCase();
  const user = await authService.findUserByEmail(email);

  if (user) {
    const otp = await otpService.generateAndStoreOtp(email);
    await emailService.sendOtpEmail(email, otp);
  }

  return sendSuccess(
    res,
    null,
    "If an account with that email exists, an OTP has been sent."
  );
});

export const resendOtp = asyncHandler(async (req: Request, res: Response) => {
  const validation = validateForgotPasswordInput(req.body);
  if (!validation.isValid) {
    throw new AppError(validation.error || "Invalid input", 400);
  }

  const email = (req.body.email as string).trim().toLowerCase();
  const remaining = await otpService.getResendCooldownRemaining(email);
  if (remaining > 0) {
    throw new AppError(
      `Please wait ${remaining} seconds before requesting a new OTP.`,
      429
    );
  }

  const user = await authService.findUserByEmail(email);
  if (user) {
    const otp = await otpService.generateAndStoreOtp(email);
    await emailService.sendOtpEmail(email, otp);
  }

  return sendSuccess(
    res,
    null,
    "If an account with that email exists, a new OTP has been sent."
  );
});

export const verifyOtp = asyncHandler(async (req: Request, res: Response) => {
  const validation = validateVerifyOtpInput(req.body);
  if (!validation.isValid) {
    throw new AppError(validation.error || "Invalid input", 400);
  }

  const email = (req.body.email as string).trim().toLowerCase();
  const otp = (req.body.otp as string).trim();

  const result = await otpService.verifyOtp(email, otp, false);
  if (!result.valid) {
    throw new AppError(result.error || "Invalid or expired OTP", 400);
  }

  return sendSuccess(res, null, "OTP verified successfully");
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const validation = validateResetPasswordInput(req.body);
  if (!validation.isValid) {
    throw new AppError(validation.error || "Invalid input", 400);
  }

  const email = (req.body.email as string).trim().toLowerCase();
  const otp = (req.body.otp as string).trim();
  const newPassword = req.body.newPassword as string;

  const result = await otpService.verifyOtp(email, otp, true);
  if (!result.valid) {
    throw new AppError(result.error || "Invalid or expired OTP", 400);
  }

  const user = await authService.findUserByEmail(email);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  await authService.updatePassword(email, newPassword);
  return sendSuccess(res, null, "Password reset successfully");
});
