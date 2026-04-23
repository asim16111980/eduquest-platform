/**
 * @file FormField component
 * @description Wrapper component for form fields with label and error
 * @module FormField
 */

import React, { useId } from 'react';
import { cn } from '@lib/utils';
import Input, { type InputProps } from '@components/ui/Input';
import FormError from '@components/ui/FormError';

/**
 * FormField component props
 */
export interface FormFieldProps extends Omit<InputProps, 'id'> {
  /** Custom ID */
  id?: string;
  /** Field name */
  name: string;
  /** Field label */
  label: string;
  /** Error message */
  error?: string;
  /** Helper text */
  helperText?: string;
  /** Required field indicator */
  required?: boolean;
  /** Custom input component */
  renderInput?: (props: InputProps) => React.ReactNode;
  /** Additional wrapper classes */
  wrapperClassName?: string;
}

/**
 * FormField component
 *
 * Combines label, input, and error message in an accessible wrapper.
 * Automatically generates IDs and associates labels with inputs.
 *
 * @example
 * ```tsx
 * <FormField
 *   name="email"
 *   label="البريد الإلكتروني"
 *   type="email"
 *   error={errors.email}
 *   helperText="سنستخدم بريدك لتسجيل الدخول"
 *   required
 * />
 * ```
 */
const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
  (
    {
      name,
      label,
      error,
      helperText,
      required,
      renderInput,
      wrapperClassName,
      id: explicitId,
      ...inputProps
    },
    ref
  ) => {
    const generatedId = useId();
    const id = explicitId || generatedId;
    const errorId = `${id}-error`;
    const helperId = `${id}-helper`;

    const inputElement = (
      <Input
        {...inputProps}
        ref={ref}
        id={id}
        name={name}
        error={error}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : helperText ? helperId : undefined}
      />
    );

    return (
      <div className={cn('w-full', wrapperClassName)}>
        {/* Label */}
        <label
          htmlFor={id}
          className={cn(
            'block text-sm font-medium text-neutral-700 mb-1.5',
            error && 'text-danger-600',
            required && 'after:content-["*"] after:text-danger-500 after:mr-1'
          )}
        >
          {label}
        </label>

        {/* Input */}
        {renderInput ? renderInput(inputElement as InputProps) : inputElement}

        {/* Error or helper text */}
        {error ? (
          <FormError message={error} className="mt-1.5" />
        ) : helperText ? (
          <p id={helperId} className="mt-1.5 text-sm text-neutral-500">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

FormField.displayName = 'FormField';

/**
 * CheckboxField component
 * For checkbox/toggle fields
 */
export interface CheckboxFieldProps {
  name: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * CheckboxField for boolean fields
 */
export function CheckboxField({
  name,
  label,
  checked,
  onChange,
  error,
  disabled,
  className,
}: CheckboxFieldProps) {
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <input
        type="checkbox"
        name={name}
        id={name}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        disabled={disabled}
        className={cn(
          'w-4 h-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      />
      <div className="flex-1">
        <label
          htmlFor={name}
          className={cn(
            'text-sm font-medium',
            error ? 'text-danger-600' : 'text-neutral-700',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          {label}
        </label>
        {error && (
          <p className="mt-1 text-xs text-danger-600">{error}</p>
        )}
      </div>
    </div>
  );
}

/**
 * TextAreaField component
 * For multi-line text input
 */
export interface TextAreaFieldProps {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  helperText?: string;
  required?: boolean;
  rows?: number;
  maxLength?: number;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * TextAreaField for multi-line text
 */
export function TextAreaField({
  name,
  label,
  value,
  onChange,
  error,
  helperText,
  required,
  rows = 4,
  maxLength,
  placeholder,
  disabled,
  className,
}: TextAreaFieldProps) {
  const id = useId();

  return (
    <div className={cn('w-full', className)}>
      <label
        htmlFor={id}
        className={cn(
          'block text-sm font-medium text-neutral-700 mb-1.5',
          error && 'text-danger-600',
          required && 'after:content-["*"] after:text-danger-500 after:mr-1'
        )}
      >
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        maxLength={maxLength}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={!!error}
        className={cn(
          'input-base min-h-[100px] resize-y',
          error && 'border-danger-500 focus:ring-danger-500',
          disabled && 'bg-neutral-100 cursor-not-allowed'
        )}
      />
      <div className="flex items-center justify-between mt-1.5">
        {error ? (
          <FormError message={error} />
        ) : helperText ? (
          <p className="text-sm text-neutral-500">{helperText}</p>
        ) : null}
        {maxLength && (
          <span className={cn(
            'text-xs',
            value.length > maxLength * 0.9 ? 'text-danger-600' : 'text-neutral-400'
          )}>
            {value.length} / {maxLength}
          </span>
        )}
      </div>
    </div>
  );
}

export default FormField;
