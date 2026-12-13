export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export function validateRegisterInput(body: unknown): ValidationResult {
  if (typeof body !== 'object' || body === null) {
    return { isValid: false, error: 'Email and password are required' };
  }

  const { email, password } = body as Record<string, unknown>;
  if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
    return { isValid: false, error: 'Email and password are required' };
  }

  if (password.length < 8) {
    return { isValid: false, error: 'Password must be at least 8 characters long' };
  }

  return { isValid: true };
}

export function validateLoginInput(body: unknown): ValidationResult {
  if (typeof body !== 'object' || body === null) {
    return { isValid: false, error: 'Email and password are required' };
  }

  const { email, password } = body as Record<string, unknown>;
  if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
    return { isValid: false, error: 'Email and password are required' };
  }

  return { isValid: true };
}

export function validateForgotPasswordInput(body: unknown): ValidationResult {
  if (typeof body !== 'object' || body === null) {
    return { isValid: false, error: 'Email is required' };
  }

  const { email } = body as Record<string, unknown>;
  if (!email || typeof email !== 'string' || !email.trim()) {
    return { isValid: false, error: 'Email is required' };
  }

  return { isValid: true };
}

export function validateVerifyOtpInput(body: unknown): ValidationResult {
  if (typeof body !== 'object' || body === null) {
    return { isValid: false, error: 'Email and OTP are required' };
  }

  const { email, otp } = body as Record<string, unknown>;
  if (!email || typeof email !== 'string' || !email.trim()) {
    return { isValid: false, error: 'Email is required' };
  }

  if (!otp || typeof otp !== 'string' || !/^\d{6}$/.test(otp.trim())) {
    return { isValid: false, error: 'A valid 6-digit OTP is required' };
  }

  return { isValid: true };
}

export function validateResetPasswordInput(body: unknown): ValidationResult {
  const otpValidation = validateVerifyOtpInput(body);
  if (!otpValidation.isValid) {
    return otpValidation;
  }

  const { newPassword } = body as Record<string, unknown>;
  if (!newPassword || typeof newPassword !== 'string') {
    return { isValid: false, error: 'New password is required' };
  }

  if (newPassword.length < 8) {
    return { isValid: false, error: 'Password must be at least 8 characters long' };
  }

  return { isValid: true };
}
