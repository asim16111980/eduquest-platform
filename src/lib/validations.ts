/**
 * @file Validation schemas and utilities
 * @description Form validation schemas using Zod for type-safe validation
 * @module validations
 */

import { VALIDATION_MESSAGES } from './constants';

/**
 * Email validation regex
 * Matches standard email format
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Arabic characters regex
 * Matches Arabic script characters
 */
const ARABIC_REGEX = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

/**
 * Latin characters regex
 * Matches Latin script characters
 */
const LATIN_REGEX = /^[A-Za-z\s'-]+$/;

/**
 * Password strength requirements
 */
interface PasswordStrength {
  isValid: boolean;
  errors: string[];
}

/**
 * Validate email format
 */
export function validateEmail(email: string): { isValid: boolean; error?: string } {
  if (!email || email.trim().length === 0) {
    return { isValid: false, error: VALIDATION_MESSAGES.required };
  }

  if (!EMAIL_REGEX.test(email)) {
    return { isValid: false, error: VALIDATION_MESSAGES.emailInvalid };
  }

  return { isValid: true };
}

/**
 * Validate password strength
 * Requirements: 8+ chars, uppercase, lowercase, number, special char
 */
export function validatePassword(password: string): PasswordStrength {
  const errors: string[] = [];

  if (!password || password.length < 8) {
    errors.push(VALIDATION_MESSAGES.passwordTooShort);
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('كلمة المرور يجب أن تحتوي على حرف كبير على الأقل');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('كلمة المرور يجب أن تحتوي على حرف صغير على الأقل');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('كلمة المرور يجب أن تحتوي على رقم على الأقل');
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('كلمة المرور يجب أن تحتوي على رمز خاص على الأقل');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate Arabic name
 * Must contain Arabic characters and be at least 3 characters
 */
export function validateArabicName(name: string): { isValid: boolean; error?: string } {
  if (!name || name.trim().length === 0) {
    return { isValid: false, error: VALIDATION_MESSAGES.required };
  }

  if (name.trim().length < 3) {
    return { isValid: false, error: VALIDATION_MESSAGES.nameTooShort };
  }

  if (!ARABIC_REGEX.test(name)) {
    return { isValid: false, error: VALIDATION_MESSAGES.nameInvalidAr };
  }

  return { isValid: true };
}

/**
 * Validate English name
 * Must contain only Latin characters and be at least 3 characters
 */
export function validateEnglishName(name: string): { isValid: boolean; error?: string } {
  if (!name || name.trim().length === 0) {
    return { isValid: false, error: VALIDATION_MESSAGES.required };
  }

  if (name.trim().length < 3) {
    return { isValid: false, error: VALIDATION_MESSAGES.nameTooShort };
  }

  // Allow spaces, hyphens, and apostrophes in addition to letters
  const sanitized = name.replace(/['-]/g, '').replace(/\s/g, '');
  if (!LATIN_REGEX.test(sanitized)) {
    return { isValid: false, error: VALIDATION_MESSAGES.nameInvalidEn };
  }

  return { isValid: true };
}

/**
 * Validate login credentials
 */
export function validateLoginCredentials(email: string, password: string): {
  isValid: boolean;
  errors: { email?: string; password?: string };
} {
  const errors: { email?: string; password?: string } = {};

  const emailResult = validateEmail(email);
  if (!emailResult.isValid) {
    errors.email = emailResult.error;
  }

  if (!password || password.length === 0) {
    errors.password = VALIDATION_MESSAGES.required;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate registration data
 */
export function validateRegistration(data: {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  arabicName: string;
}): {
  isValid: boolean;
  errors: {
    email?: string;
    password?: string;
    confirmPassword?: string;
    fullName?: string;
    arabicName?: string;
  };
} {
  const errors: {
    email?: string;
    password?: string;
    confirmPassword?: string;
    fullName?: string;
    arabicName?: string;
  } = {};

  // Validate email
  const emailResult = validateEmail(data.email);
  if (!emailResult.isValid) {
    errors.email = emailResult.error;
  }

  // Validate password
  const passwordResult = validatePassword(data.password);
  if (!passwordResult.isValid) {
    errors.password = VALIDATION_MESSAGES.passwordWeak;
  }

  // Validate password confirmation
  if (data.password !== data.confirmPassword) {
    errors.confirmPassword = VALIDATION_MESSAGES.passwordMismatch;
  }

  // Validate English name
  const fullNameResult = validateEnglishName(data.fullName);
  if (!fullNameResult.isValid) {
    errors.fullName = fullNameResult.error;
  }

  // Validate Arabic name
  const arabicNameResult = validateArabicName(data.arabicName);
  if (!arabicNameResult.isValid) {
    errors.arabicName = arabicNameResult.error;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Check if passwords match
 */
export function passwordsMatch(password: string, confirmPassword: string): boolean {
  return password === confirmPassword;
}

export default {
  validateEmail,
  validatePassword,
  validateArabicName,
  validateEnglishName,
  validateLoginCredentials,
  validateRegistration,
  passwordsMatch,
};
