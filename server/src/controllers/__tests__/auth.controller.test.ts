import { Request, Response, NextFunction } from 'express';
import { getCsrfToken, register, login, googleCallback, logout, me } from '../auth.controller';
import { AppError } from '../../errors/app-error';
import { authService } from '../../services/auth.service';
import * as csrfMiddleware from '../../middlewares/csrf.middleware';
import * as authUtil from '../../utils/auth.util';

jest.mock('../../services/auth.service', () => ({
  authService: {
    registerUser: jest.fn(),
    loginUser: jest.fn(),
    findUserByEmail: jest.fn(),
    findUserById: jest.fn(),
  },
}));

jest.mock('../../middlewares/csrf.middleware', () => ({
  generateToken: jest.fn(),
}));

jest.mock('../../utils/auth.util', () => ({
  setTokenCookie: jest.fn(),
}));

describe('Auth Controller', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      body: {},
    };
    mockNext = jest.fn() as unknown as NextFunction;
    mockRes = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
      clearCookie: jest.fn(),
      redirect: jest.fn(),
    };
    jest.clearAllMocks();
  });

  describe('getCsrfToken', () => {
    it('should generate and return csrf token', () => {
      (csrfMiddleware.generateToken as jest.Mock).mockReturnValue('test-token');
      getCsrfToken(mockReq as Request, mockRes as Response);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: { csrfToken: 'test-token' },
      });
    });
  });

  describe('register', () => {
    it('should call next with 400 AppError if email or password missing', async () => {
      register(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect((mockNext as jest.Mock).mock.calls[0][0].statusCode).toBe(400);
    });

    it('should call next with 400 AppError if password is too short', async () => {
      mockReq.body = { email: 'test@test.com', password: 'short' };
      await register(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect((mockNext as jest.Mock).mock.calls[0][0].statusCode).toBe(400);
    });

    it('should call next with 409 AppError if user already exists', async () => {
      mockReq.body = { email: 'test@test.com', password: 'password123' };
      (authService.registerUser as jest.Mock).mockRejectedValue(new AppError('User already exists', 409));

      await register(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect((mockNext as jest.Mock).mock.calls[0][0].statusCode).toBe(409);
    });

    it('should register user and set cookie', async () => {
      mockReq.body = { email: 'test@test.com', password: 'password123' };
      (authService.registerUser as jest.Mock).mockResolvedValue({ id: 1, email: 'test@test.com' });

      await register(mockReq as Request, mockRes as Response, mockNext);

      expect(authService.registerUser).toHaveBeenCalledWith('test@test.com', 'password123');
      expect(authUtil.setTokenCookie).toHaveBeenCalledWith(mockRes, 1);
      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'User registered successfully',
        data: { id: 1, email: 'test@test.com' },
      });
    });
  });

  describe('login', () => {
    it('should call next with 400 AppError if email or password missing', async () => {
      await login(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect((mockNext as jest.Mock).mock.calls[0][0].statusCode).toBe(400);
    });

    it('should call next with 401 AppError on invalid credentials (user not found or invalid password)', async () => {
      mockReq.body = { email: 'test@test.com', password: 'password123' };
      (authService.loginUser as jest.Mock).mockRejectedValue(new AppError('Invalid credentials', 401));

      await login(mockReq as Request, mockRes as Response, mockNext);
      await new Promise(process.nextTick);
      expect(mockNext).toHaveBeenCalledWith(expect.any(AppError));
      expect((mockNext as jest.Mock).mock.calls[0][0].statusCode).toBe(401);
    });

    it('should login user and set cookie', async () => {
      mockReq.body = { email: 'test@test.com', password: 'password123' };
      (authService.loginUser as jest.Mock).mockResolvedValue({ id: 1, email: 'test@test.com' });

      await login(mockReq as Request, mockRes as Response, mockNext);
      expect(authService.loginUser).toHaveBeenCalledWith('test@test.com', 'password123');
      expect(authUtil.setTokenCookie).toHaveBeenCalledWith(mockRes, 1);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Login successful',
        data: { id: 1, email: 'test@test.com' },
      });
    });
  });

  describe('googleCallback', () => {
    it('should redirect to frontend dashboard on success', () => {
      mockReq.user = { id: 1 } as any;
      googleCallback(mockReq as Request, mockRes as Response);
      expect(authUtil.setTokenCookie).toHaveBeenCalledWith(mockRes, 1);
      expect(mockRes.redirect).toHaveBeenCalled();
    });

    it('should redirect to login on failure', () => {
      googleCallback(mockReq as Request, mockRes as Response);
      expect(mockRes.redirect).toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('should clear cookie', () => {
      logout(mockReq as Request, mockRes as Response);
      expect(mockRes.clearCookie).toHaveBeenCalledWith('auth_token');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Logged out',
        data: null,
      });
    });
  });

  describe('me', () => {
    it('should return user info', () => {
      (mockReq as any).user = { id: 1, email: 'test@test.com' };
      me(mockReq as Request, mockRes as Response);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: { id: 1, email: 'test@test.com' },
      });
    });
  });
});
