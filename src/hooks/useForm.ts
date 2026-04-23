/**
 * @file Form hook
 * @description Custom hook for form handling with validation
 * @module useForm
 */

import { useState, useCallback, ChangeEvent, FormEvent } from 'react';

/**
 * Form validation function type
 */
export type Validator<T> = (values: T) => Partial<Record<keyof T, string>>;

/**
 * Form hook options
 */
export interface UseFormOptions<T> {
  initialValues: T;
  validate?: Validator<T>;
  onSubmit?: (values: T) => void | Promise<void>;
}

/**
 * Form hook return type
 */
export interface UseFormReturn<T> {
  // Values
  values: T;
  errors: Partial<Record<keyof T, string>>;
  touched: Partial<Record<keyof T, boolean>>;

  // State
  isSubmitting: boolean;
  isValid: boolean;
  isDirty: boolean;

  // Handlers
  handleChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  handleBlur: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  handleSubmit: (e?: FormEvent) => void;

  // Actions
  setValue: <K extends keyof T>(field: K, value: T[K]) => void;
  setError: <K extends keyof T>(field: K, error: string) => void;
  clearError: <K extends keyof T>(field: K) => void;
  setTouched: <K extends keyof T>(field: K, touched: boolean) => void;
  reset: () => void;
  resetForm: (newValues?: T) => void;
  validateField: <K extends keyof T>(field: K) => void;
  validateForm: () => boolean;
}

/**
 * Custom hook for form handling with validation
 *
 * @example
 * ```tsx
 * const { values, errors, handleChange, handleSubmit } = useForm({
 *   initialValues: { email: '', password: '' },
 *   validate: (v) => ({
 *     email: !v.email ? 'Required' : undefined,
 *     password: !v.password ? 'Required' : undefined,
 *   }),
 *   onSubmit: async (values) => {
 *     await login(values);
 *   },
 * });
 * ```
 */
export function useForm<T extends Record<string, unknown>>({
  initialValues,
  validate,
  onSubmit,
}: UseFormOptions<T>): UseFormReturn<T> {
  // State
  const [values, setValues] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  /**
   * Check if form is valid
   */
  const isValid = Object.keys(errors).length === 0;

  /**
   * Run validation on current values
   */
  const runValidation = useCallback(
    (vals: T): Partial<Record<keyof T, string>> => {
      if (!validate) return {};
      return validate(vals);
    },
    [validate]
  );

  /**
   * Handle input change
   */
  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value, type } = e.target;

      setValues((prev) => ({
        ...prev,
        [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
      }));

      setIsDirty(true);

      // Clear error when user starts typing
      if (errors[name as keyof T]) {
        setErrors((prev) => ({
          ...prev,
          [name]: undefined,
        }));
      }
    },
    [errors]
  );

  /**
   * Handle input blur
   */
  const handleBlur = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name } = e.target;

      setTouched((prev) => ({
        ...prev,
        [name]: true,
      }));

      // Validate field on blur
      if (validate) {
        const fieldErrors = runValidation(values);
        if (fieldErrors[name as keyof T]) {
          setErrors((prev) => ({
            ...prev,
            [name]: fieldErrors[name as keyof T],
          }));
        }
      }
    },
    [runValidation, values, validate]
  );

  /**
   * Set a specific field value
   */
  const setValue = useCallback(<K extends keyof T>(field: K, value: T[K]) => {
    setValues((prev) => ({
      ...prev,
      [field]: value,
    }));
    setIsDirty(true);
  }, []);

  /**
   * Set error for a specific field
   */
  const setError = useCallback(<K extends keyof T>(field: K, error: string) => {
    setErrors((prev) => ({
      ...prev,
      [field]: error,
    }));
  }, []);

  /**
   * Clear error for a specific field
   */
  const clearError = useCallback(<K extends keyof T>(field: K) => {
    setErrors((prev) => ({
      ...prev,
      [field]: undefined,
    }));
  }, []);

  /**
   * Set touched state for a specific field
   */
  const setTouchedField = useCallback(<K extends keyof T>(field: K, touchedValue: boolean) => {
    setTouched((prev) => ({
      ...prev,
      [field]: touchedValue,
    }));
  }, []);

  /**
   * Validate a specific field
   */
  const validateField = useCallback(
    <K extends keyof T>(field: K) => {
      if (!validate) return;

      const fieldErrors = runValidation(values);
      setErrors((prev) => ({
        ...prev,
        [field]: fieldErrors[field],
      }));
    },
    [runValidation, values, validate]
  );

  /**
   * Validate entire form
   */
  const validateForm = useCallback((): boolean => {
    if (!validate) return true;

    const fieldErrors = runValidation(values);
    setErrors(fieldErrors);
    return Object.keys(fieldErrors).length === 0;
  }, [runValidation, values, validate]);

  /**
   * Handle form submission
   */
  const handleSubmit = useCallback(
    async (e?: FormEvent) => {
      e?.preventDefault();
      e?.stopPropagation();

      // Validate before submit
      if (validate && !validateForm()) {
        // Mark all fields as touched
        const allTouched = Object.keys(values).reduce(
          (acc, key) => ({ ...acc, [key]: true }),
          {} as Partial<Record<keyof T, boolean>>
        );
        setTouched(allTouched);
        return;
      }

      if (!onSubmit) return;

      setIsSubmitting(true);

      try {
        await onSubmit(values);
      } catch (error) {
        console.error('Form submission error:', error);
      } finally {
        setIsSubmitting(false);
      }
    },
    [validate, validateForm, onSubmit, values]
  );

  /**
   * Reset form to initial values
   */
  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
    setIsDirty(false);
  }, [initialValues]);

  /**
   * Reset form with new values
   */
  const resetForm = useCallback((newValues?: T) => {
    const vals = newValues ?? initialValues;
    setValues(vals);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
    setIsDirty(false);
  }, [initialValues]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    isValid,
    isDirty,
    handleChange,
    handleBlur,
    handleSubmit,
    setValue,
    setError,
    clearError,
    setTouched: setTouchedField,
    reset,
    resetForm,
    validateField,
    validateForm,
  };
}

export default useForm;
