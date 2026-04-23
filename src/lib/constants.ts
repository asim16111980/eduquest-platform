/**
 * @file Application constants
 * @description Centralized constants for stages, subjects, and validation messages
 * @module constants
 */

import type { Subject, Difficulty } from '../types';

/**
 * Educational stages in the Egyptian system
 */
export const STAGES = {
  primary: {
    label: 'المرحلة الابتدائية',
    labelEn: 'Primary',
    grades: [1, 2, 3, 4, 5, 6] as const,
    color: 'primary',
    icon: '🎒',
  },
  preparatory: {
    label: 'المرحلة الإعدادية',
    labelEn: 'Preparatory',
    grades: [7, 8, 9] as const,
    color: 'secondary',
    icon: '📚',
  },
  secondary: {
    label: 'المرحلة الثانوية',
    labelEn: 'Secondary',
    grades: [10, 11, 12] as const,
    color: 'success',
    icon: '🎓',
  },
} as const;

/**
 * Subject definitions with Arabic labels and icons
 */
export const SUBJECTS: Record<Subject, { label: string; labelEn: string; icon: string; color: string }> = {
  math: {
    label: 'الرياضيات',
    labelEn: 'Mathematics',
    icon: '📐',
    color: 'blue',
  },
  arabic: {
    label: 'اللغة العربية',
    labelEn: 'Arabic Language',
    icon: '📖',
    color: 'green',
  },
  science: {
    label: 'العلوم',
    labelEn: 'Science',
    icon: '🔬',
    color: 'teal',
  },
  english: {
    label: 'اللغة الإنجليزية',
    labelEn: 'English Language',
    icon: '🌐',
    color: 'purple',
  },
  geography: {
    label: 'الجغرافيا',
    labelEn: 'Geography',
    icon: '🗺️',
    color: 'orange',
  },
  history: {
    label: 'التاريخ',
    labelEn: 'History',
    icon: '📜',
    color: 'amber',
  },
} as const;

/**
 * Difficulty level definitions
 */
export const DIFFICULTIES: Record<Difficulty, { label: string; labelEn: string; color: string }> = {
  easy: {
    label: 'سهل',
    labelEn: 'Easy',
    color: 'success',
  },
  medium: {
    label: 'متوسط',
    labelEn: 'Medium',
    color: 'warning',
  },
  hard: {
    label: 'صعب',
    labelEn: 'Hard',
    color: 'danger',
  },
} as const;

/**
 * Validation error messages in Arabic
 */
export const VALIDATION_MESSAGES = {
  // Required fields
  required: 'هذا الحقل مطلوب',

  // Email validation
  emailInvalid: 'البريد الإلكتروني غير صحيح',
  emailTaken: 'البريد الإلكتروني مستخدم بالفعل',

  // Password validation
  passwordWeak: 'كلمة المرور يجب أن تحتوي على 8 أحرف على الأقل، حرف كبير، رقم، ورمز خاص',
  passwordMismatch: 'كلمة المرور وتأكيدها غير متطابقتين',
  passwordTooShort: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل',

  // Name validation
  nameTooShort: 'الاسم يجب أن يكون 3 أحرف على الأقل',
  nameInvalidAr: 'الاسم العربي يجب أن يحتوي على أحرف عربية فقط',
  nameInvalidEn: 'الاسم الإنجليزي يجب أن يحتوي على أحرف إنجليزية فقط',

  // Auth errors
  invalidCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
  tooManyAttempts: 'تم تجاوز عدد محاولات الدخول. يرجى المحاولة بعد 15 دقيقة',
  userNotFound: 'المستخدم غير موجود',
  weakPassword: 'كلمة المرور ضعيفة جداً',

  // Network errors
  networkError: 'خطأ في الاتصال. يرجى التحقق من الإنترنت والمحاولة مجدداً',
  serverError: 'خطأ في الخادم. يرجى المحاولة لاحقاً',
  timeoutError: 'انتهت مهلة الاتصال. يرجى المحاولة مجدداً',

  // General errors
  generalError: 'حدث خطأ غير متوقع. يرجى المحاولة لاحقاً',
  unauthorized: 'غير مصرح لك بالقيام بهذا الإجراء',
  forbidden: 'ليس لديك صلاحية الوصول',
} as const;

/**
 * Grade to stage mapping
 */
export const GRADE_TO_STAGE: Record<number, 'primary' | 'preparatory' | 'secondary'> = {
  1: 'primary',
  2: 'primary',
  3: 'primary',
  4: 'primary',
  5: 'primary',
  6: 'primary',
  7: 'preparatory',
  8: 'preparatory',
  9: 'preparatory',
  10: 'secondary',
  11: 'secondary',
  12: 'secondary',
};

/**
 * Points configuration
 */
export const POINTS = {
  // Base points per correct answer
  correctAnswer: 10,
  // Bonus multipliers
  streakBonus: {
    3: 1.1,    // 10% bonus for 3 streak
    5: 1.25,   // 25% bonus for 5 streak
    10: 1.5,   // 50% bonus for 10 streak
  },
  // Time bonus (percentage)
  timeBonus: {
    under30s: 1.2,
    under60s: 1.1,
  },
  // Level thresholds
  levelThresholds: [0, 100, 250, 500, 1000, 2000, 3500, 5000, 7500, 10000],
} as const;

/**
 * App routes
 */
export const ROUTES = {
  home: '/',
  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  authCallback: '/auth/callback',
  dashboard: '/dashboard',
  profile: '/profile',
  games: '/games',
  leaderboard: '/leaderboard',
  admin: '/admin',
  terms: '/terms',
  privacy: '/privacy',
} as const;

/**
 * Local storage keys
 */
export const STORAGE_KEYS = {
  auth: 'eduquest_auth',
  theme: 'eduquest_theme',
  onboarding: 'eduquest_onboarding_complete',
} as const;
