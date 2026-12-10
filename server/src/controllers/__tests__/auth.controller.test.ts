import { Request, Response, NextFunction } from 'express';
import { getCsrfToken, register, login, googleCallback, logout, me } from '../auth.controller';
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
    it('should return 400 if email or password missing', async () => {
      await register(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        error: 'Email and password are required',
      });
    });

    it('should return 400 if password is too short', async () => {
      mockReq.body = { email: 'test@test.com', password: 'short' };
      await register(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        error: 'Password must be at least 8 characters long',
      });
    });

    it('should return 409 if user already exists', async () => {
      mockReq.body = { email: 'test@test.com', password: 'password123' };
      const err: any = new Error('User already exists');
      err.statusCode = 409;
      (authService.registerUser as jest.Mock).mockRejectedValue(err);

      await register(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(409);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        error: 'User already exists',
      });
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
    it('should return 400 if email or password missing', async () => {
      await login(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        error: 'Email and password are required',
      });
    });

    it('should return 401 on invalid credentials (user not found or invalid password)', async () => {
      mockReq.body = { email: 'test@test.com', password: 'password123' };
      const err: any = new Error('Invalid credentials');
      err.statusCode = 401;
      (authService.loginUser as jest.Mock).mockRejectedValue(err);

      await login(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        error: 'Invalid credentials',
      });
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
