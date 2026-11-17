import { Request, Response } from "express";
import { generateToken } from "../middlewares/csrf.middleware";
import { setTokenCookie } from "../utils/auth.util";
import { authService } from "../services/auth.service";
import { validateRegisterInput, validateLoginInput } from "../validators/auth.validator";
import { sendSuccess, sendError } from "../utils/response.util";
import { AppError } from "../errors/app-error";

export const getCsrfToken = (req: Request, res: Response) => {
    const token = generateToken(req, res);
    return sendSuccess(res, { csrfToken: token });
};

export const register = async (req: Request, res: Response) => {
    const validation = validateRegisterInput(req.body);
    if (!validation.isValid) {
        return sendError(res, validation.error, 400);
    }

    const { email, password } = req.body as { email: string; password: string };

    try {
        const user = await authService.registerUser(email, password);

        setTokenCookie(res, user.id);
        return sendSuccess(res, { id: user.id, email: user.email }, 'User registered successfully', 201);
    } catch (err: unknown) {
        if (err instanceof AppError) {
            return sendError(res, err.message, err.statusCode);
        }
        console.error(err);
        return sendError(res, 'Internal server error', 500);
    }
};

export const login = async (req: Request, res: Response) => {
    const validation = validateLoginInput(req.body);
    if (!validation.isValid) {
        return sendError(res, validation.error, 400);
    }

    const { email, password } = req.body as { email: string; password: string };

    try {
        const user = await authService.loginUser(email, password);

        setTokenCookie(res, user.id);
        return sendSuccess(res, { id: user.id, email: user.email }, 'Login successful');
    } catch (err: unknown) {
        if (err instanceof AppError) {
            return sendError(res, err.message, err.statusCode);
        }
        console.error(err);
        return sendError(res, 'Internal server error', 500);
    }
};

export const googleCallback = (req: Request, res: Response) => {
    const user = req.user;
    if (user?.id) {
        setTokenCookie(res, user.id);
        // Redirect to frontend dashboard
        res.redirect(process.env.FRONTEND_URL || 'http://localhost:3000');
    } else {
        res.redirect(process.env.FRONTEND_URL ? `${process.env.FRONTEND_URL}/login` : 'http://localhost:3000/login');
    }
};

export const logout = (req: Request, res: Response) => {
    res.clearCookie('auth_token');
    return sendSuccess(res, null, 'Logged out');
};

export const me = (req: Request, res: Response) => {
    const user = req.user;
    if (!user) {
        return sendError(res, 'Unauthorized', 401);
    }

    return sendSuccess(res, {
        id: user.id,
        email: user.email,
    });
};
