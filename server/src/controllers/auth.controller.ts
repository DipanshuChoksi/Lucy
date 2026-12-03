import { Request, Response } from "express";
import { generateToken } from "../middlewares/csrf.middleware";
import { setTokenCookie } from "../utils/auth.util";
import { authService } from "../services/auth.service";
import { validateRegisterInput, validateLoginInput } from "../validators/auth.validator";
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
