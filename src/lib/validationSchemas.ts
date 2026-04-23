/**
 * @file Validation schemas with Zod
 * @description Type-safe validation schemas with comprehensive Arabic error messages
 * @module validationSchemas
 */

import { z } from 'zod';

// ============================================================================
// Constants and Regex Patterns
// ============================================================================

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ARABIC_REGEX = /^[\u0600-\u06FF\s]+$/;
const LATIN_REGEX = /^[A-Za-z\s'-]+$/;
const PASSWORD_MIN_LENGTH = 8;
const NAME_MIN_LENGTH = 3;
const NAME_MAX_LENGTH = 50;
const ARABIC_NAME_MIN_LENGTH = 5;

// ============================================================================
// Error Messages
// ============================================================================

export const VALIDATION_ERRORS = {
  // Required fields
  required: 'هذا الحقل مطلوب',

  // Email errors
  emailRequired: 'يرجى إدخال البريد الإلكتروني',
  emailInvalid: 'يرجى إدخال بريد إلكتروني صحيح بهذا الشكل: example@domain.com',
  emailTaken: 'هذا البريد الإلكتروني مسجّل بالفعل. هل تريد تسجيل الدخول؟',

  // Password errors (specific by rule)
  passwordRequired: 'يرجى إدخال كلمة المرور',
  passwordTooShort: 'كلمة المرور قصيرة جداً — يجب أن تكون 8 أحرف على الأقل',
  passwordNoUppercase: 'أضف حرفاً كبيراً على الأقل (A-Z)',
  passwordNoLowercase: 'أضف حرفاً صغيراً على الأقل (a-z)',
  passwordNoNumber: 'أضف رقماً على الأقل (0-9)',
  passwordNoSpecial: 'أضف رمزاً خاصاً على الأقل مثل !@#$',
  passwordWeak: 'كلمة المرور ضعيفة جداً',

  // Confirm password
  confirmPasswordRequired: 'يرجى تأكيد كلمة المرور',
  passwordsMismatch: 'كلمة المرور وتأكيدها غير متطابقتين',

  // Name errors
  fullNameRequired: 'يرجى إدخال الاسم بالإنجليزي',
  fullNameTooShort: `الاسم يجب أن يكون ${NAME_MIN_LENGTH} أحرف على الأقل`,
  fullNameTooLong: `الاسم يجب ألا يتجاوز ${NAME_MAX_LENGTH} حرفاً`,
  fullNameInvalid: 'الاسم يجب أن يحتوي على أحرف إنجليزية فقط',

  // Arabic name errors
  arabicNameRequired: 'يرجى إدخال الاسم بالعربية',
  arabicNameTooShort: `الاسم العربي يجب أن يكون ${ARABIC_NAME_MIN_LENGTH} أحرف على الأقل`,
  arabicNameTooLong: `الاسم العربي يجب ألا يتجاوز ${NAME_MAX_LENGTH} حرفاً`,
  arabicNameInvalid: 'يرجى إدخال الاسم الكامل باللغة العربية فقط',

  // Stage and grade
  stageRequired: 'يرجى اختيار مرحلتك الدراسية',
  gradeRequired: 'يرجى اختيار صفك الدراسي',

  // Terms
  termsRequired: 'يجب الموافقة على الشروط والأحكام للمتابعة',

  // Auth errors
  invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة. يرجى المراجعة والمحاولة مجدداً',
  emailNotConfirmed: 'لم يتم التحقق من بريدك الإلكتروني بعد. تحقق من صندوق الوارد',
  tooManyAttempts: 'تم تجاوز عدد المحاولات المسموح بها. يرجى الانتظار 15 دقيقة',

  // Network errors
  networkError: 'خطأ في الاتصال. يرجى التحقق من اتصالك بالإنترنت',
  rateLimitError: 'تم تجاوز الحد المسموح. يرجى الانتظار قليلاً والمحاولة مجدداً',

  // General
  generalError: 'حدث خطأ غير متوقع. يرجى المحاولة لاحقاً',
} as const;

// ============================================================================
// Base Schemas
// ============================================================================

/**
 * Email validation schema
 */
export const emailSchema = z
  .string()
  .min(1, { message: VALIDATION_ERRORS.emailRequired })
  .regex(EMAIL_REGEX, { message: VALIDATION_ERRORS.emailInvalid })
  .email({ message: VALIDATION_ERRORS.emailInvalid });

/**
 * Password validation schema with strength requirements
 */
export const passwordSchema = z
  .string()
  .min(1, { message: VALIDATION_ERRORS.passwordRequired })
  .superRefine((val, ctx) => {
    if (val.length < PASSWORD_MIN_LENGTH) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: VALIDATION_ERRORS.passwordTooShort,
      });
    }

    if (!/[A-Z]/.test(val)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: VALIDATION_ERRORS.passwordNoUppercase,
      });
    }

    if (!/[a-z]/.test(val)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: VALIDATION_ERRORS.passwordNoLowercase,
      });
    }

    if (!/[0-9]/.test(val)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: VALIDATION_ERRORS.passwordNoNumber,
      });
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(val)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: VALIDATION_ERRORS.passwordNoSpecial,
      });
    }
  });

/**
 * Full name (English/Latin) validation schema
 */
export const fullNameSchema = z
  .string()
  .min(1, { message: VALIDATION_ERRORS.fullNameRequired })
  .min(NAME_MIN_LENGTH, { message: VALIDATION_ERRORS.fullNameTooShort })
  .max(NAME_MAX_LENGTH, { message: VALIDATION_ERRORS.fullNameTooLong })
  .refine((val) => LATIN_REGEX.test(val.replace(/['-]/g, '').replace(/\s/g, '')), {
    message: VALIDATION_ERRORS.fullNameInvalid,
  });

/**
 * Arabic name validation schema
 */
export const arabicNameSchema = z
  .string()
  .min(1, { message: VALIDATION_ERRORS.arabicNameRequired })
  .min(ARABIC_NAME_MIN_LENGTH, { message: VALIDATION_ERRORS.arabicNameTooShort })
  .max(NAME_MAX_LENGTH, { message: VALIDATION_ERRORS.arabicNameTooLong })
  .regex(ARABIC_REGEX, { message: VALIDATION_ERRORS.arabicNameInvalid });

// ============================================================================
// Form Schemas
// ============================================================================

/**
 * Login form schema
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(1, { message: VALIDATION_ERRORS.passwordRequired })
    .min(6, { message: VALIDATION_ERRORS.passwordTooShort }),
  rememberMe: z.boolean().default(false),
});

/**
 * Registration form schema
 */
export const registerSchema = z
  .object({
    fullName: fullNameSchema,
    arabicName: arabicNameSchema,
    email: emailSchema,
    stage: z.string().min(1, { message: VALIDATION_ERRORS.stageRequired }),
    grade: z.number().min(1, { message: VALIDATION_ERRORS.gradeRequired }),
    password: passwordSchema,
    confirmPassword: z.string().min(1, { message: VALIDATION_ERRORS.confirmPasswordRequired }),
    termsAccepted: z.boolean().refine((val) => val === true, {
      message: VALIDATION_ERRORS.termsRequired,
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: VALIDATION_ERRORS.passwordsMismatch,
    path: ['confirmPassword'],
  });

/**
 * Forgot password form schema
 */
export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

/**
 * Reset password form schema
 */
export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, { message: VALIDATION_ERRORS.confirmPasswordRequired }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: VALIDATION_ERRORS.passwordsMismatch,
    path: ['confirmPassword'],
  });

// ============================================================================
// Type Exports
// ============================================================================

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// ============================================================================
// Password Validation Helper
// ============================================================================

export interface PasswordValidationResult {
  isValid: boolean;
  strength: 'weak' | 'fair' | 'strong' | 'veryStrong';
  checks: {
    minLength: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumber: boolean;
    hasSpecial: boolean;
  };
  errors: string[];
}

/**
 * Validate password and return detailed results
 */
export function validatePasswordDetails(password: string): PasswordValidationResult {
  const checks = {
    minLength: password.length >= PASSWORD_MIN_LENGTH,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };

  const passedChecks = Object.values(checks).filter(Boolean).length;
  const errors: string[] = [];

  if (!checks.minLength) errors.push(VALIDATION_ERRORS.passwordTooShort);
  if (!checks.hasUppercase) errors.push(VALIDATION_ERRORS.passwordNoUppercase);
  if (!checks.hasLowercase) errors.push(VALIDATION_ERRORS.passwordNoLowercase);
  if (!checks.hasNumber) errors.push(VALIDATION_ERRORS.passwordNoNumber);
  if (!checks.hasSpecial) errors.push(VALIDATION_ERRORS.passwordNoSpecial);

  let strength: PasswordValidationResult['strength'] = 'weak';
  if (passedChecks === 5) strength = 'veryStrong';
  else if (passedChecks >= 4) strength = 'strong';
  else if (passedChecks >= 2) strength = 'fair';

  return {
    isValid: passedChecks === 5,
    strength,
    checks,
    errors,
  };
}

// ============================================================================
// Auth Error Translation
// ============================================================================

interface AuthError {
  message?: string;
  code?: string;
}

/**
 * Translate Supabase auth errors to Arabic
 */
export function translateAuthError(error: AuthError | string | null): string {
  if (!error) return VALIDATION_ERRORS.generalError;

  const errorCode = typeof error === 'string' ? error : error.code || error.message || '';
  const errorMessage = typeof error === 'string' ? error : error.message || '';

  const errorMap: Record<string, string> = {
    // Supabase auth error codes
    'invalid_credentials': VALIDATION_ERRORS.invalidCredentials,
    'email_not_confirmed': VALIDATION_ERRORS.emailNotConfirmed,
    'over_request_rate_limit': VALIDATION_ERRORS.tooManyAttempts,
    'user_already_registered': VALIDATION_ERRORS.emailTaken,
    'weak_password': VALIDATION_ERRORS.passwordWeak,
    'user_not_found': VALIDATION_ERRORS.invalidCredentials,
    'network_error': VALIDATION_ERRORS.networkError,
    'rate_limit_error': VALIDATION_ERRORS.rateLimitError,

    // Common error messages
    'Invalid login credentials': VALIDATION_ERRORS.invalidCredentials,
    'User already registered': VALIDATION_ERRORS.emailTaken,
    'Email not confirmed': VALIDATION_ERRORS.emailNotConfirmed,
    'Too many requests': VALIDATION_ERRORS.tooManyAttempts,
    'Network error': VALIDATION_ERRORS.networkError,
    'Rate limit exceeded': VALIDATION_ERRORS.rateLimitError,
    'Weak password': VALIDATION_ERRORS.passwordWeak,
  };

  return errorMap[errorCode] || errorMap[errorMessage] || VALIDATION_ERRORS.generalError;
}

export default {
  loginSchema,
  registerSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  validatePasswordDetails,
  translateAuthError,
};
