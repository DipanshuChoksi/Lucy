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
