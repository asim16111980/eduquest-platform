/**
 * @file SelectInput component
 * @description Select input for stage, grade, and subject selection
 * @module SelectInput
 */

import { SelectHTMLAttributes, forwardRef } from 'react';
import { cn } from '@lib/utils';
import { STAGES, SUBJECTS } from '@lib/constants';
import type { UserStage, UserGrade, Subject } from '../../types';

/**
 * Select option type
 */
export interface SelectOption {
  value: string;
  label: string;
  labelAr?: string;
  icon?: string;
  disabled?: boolean;
}

/**
 * SelectInput component props
 */
export interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Input label */
  label?: string;
  /** Error message */
  error?: string;
  /** Options to select from */
  options?: SelectOption[];
  /** Placeholder for empty state */
  placeholder?: string;
  /** Helper text */
  helperText?: string;
  /** RTL direction */
  rtl?: boolean;
  /** Show icon in options */
  showIcons?: boolean;
}

/**
 * SelectInput component
 *
 * Features:
 * - Label and error display
 * - Custom options with icons
 * - RTL support for Arabic
 * - Placeholder option
 *
 * @example
 * ```tsx
 * <SelectInput
 *   label="المرحلة التعليمية"
 *   options={stageOptions}
 *   value={stage}
 *   onChange={handleChange}
 *   showIcons
 * />
 * ```
 */
const SelectInput = forwardRef<HTMLSelectElement, SelectInputProps>(
  (
    {
      className,
      label,
      error,
      options = [],
      placeholder = 'اختر...',
      helperText,
      rtl = true,
      showIcons = false,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const selectId = id || `select-${Math.random().toString(36).substr(2, 9)}`;
    const errorId = `${selectId}-error`;

    return (
      <div className="w-full">
        {/* Label */}
        {label && (
          <label
            htmlFor={selectId}
            className={cn(
              'block text-sm font-medium text-neutral-700 mb-1.5',
              error && 'text-danger-600'
            )}
          >
            {label}
          </label>
        )}

        {/* Select wrapper */}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : helperText ? `${selectId}-helper` : undefined}
            className={cn(
              'input-base appearance-none cursor-pointer',
              'bg-[url("data:image/svg+xml,%3csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 20 20\'%3e%3cpath stroke=\'%236b7280\' stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'1.5\' d=\'M6 8l4 4 4-4\'/%3e%3c/svg%3e")]',
              'bg-[length:1.25rem_1.25rem] bg-no-repeat',
              rtl ? 'bg-left-[1rem] pl-10' : 'bg-right-[1rem] pr-10',
              error && 'border-danger-500 focus:ring-danger-500',
              disabled && 'bg-neutral-100 cursor-not-allowed',
              className
            )}
            {...props}
          >
            {/* Placeholder option */}
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}

            {/* Options */}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {showIcons && option.icon ? `${option.icon} ` : ''}
                {option.labelAr || option.label}
              </option>
            ))}
          </select>

          {/* Custom arrow for RTL */}
          {rtl && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-neutral-400">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          )}
        </div>

        {/* Helper text or error */}
        {error ? (
          <p id={errorId} className="mt-1.5 text-sm text-danger-600 flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {error}
          </p>
        ) : helperText ? (
          <p id={`${selectId}-helper`} className="mt-1.5 text-sm text-neutral-500">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);

SelectInput.displayName = 'SelectInput';

/**
 * Create stage options from constants
 */
export function getStageOptions(): SelectOption[] {
  return (Object.keys(STAGES) as UserStage[]).map((stage) => ({
    value: stage,
    label: STAGES[stage as keyof typeof STAGES].labelEn,
    labelAr: STAGES[stage as keyof typeof STAGES].label,
    icon: STAGES[stage as keyof typeof STAGES].icon,
  }));
}

/**
 * Create grade options based on stage
 */
export function getGradeOptions(stage?: UserStage): SelectOption[] {
  let grades: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

  if (stage && stage in STAGES) {
    const stageData = STAGES[stage as keyof typeof STAGES];
    if (stageData) {
      grades = stageData.grades;
    }
  }

  return grades.map((grade) => ({
    value: grade.toString(),
    label: `Grade ${grade}`,
    labelAr: `الصف ${grade}`,
  }));
}

/**
 * Create subject options from constants
 */
export function getSubjectOptions(): SelectOption[] {
  return (Object.keys(SUBJECTS) as Subject[]).map((subject) => ({
    value: subject,
    label: SUBJECTS[subject as keyof typeof SUBJECTS].labelEn,
    labelAr: SUBJECTS[subject as keyof typeof SUBJECTS].label,
    icon: SUBJECTS[subject as keyof typeof SUBJECTS].icon,
  }));
}

/**
 * StageSelect component
 * Pre-configured select for educational stages
 */
export interface StageSelectProps extends Omit<SelectInputProps, 'options' | 'showIcons' | 'onChange' | 'value'> {
  value?: UserStage;
  onChange: (stage: UserStage) => void;
  placeholder?: string;
}

/**
 * StageSelect for stage selection
 */
export function StageSelect({ value, onChange, placeholder = 'اختر المرحلة...', ...props }: StageSelectProps) {
  return (
    <SelectInput
      label="المرحلة التعليمية"
      options={getStageOptions()}
      value={value || ''}
      onChange={(e) => onChange(e.target.value as UserStage)}
      placeholder={placeholder}
      showIcons
      rtl
      {...props}
    />
  );
}

/**
 * GradeSelect component
 * Pre-configured select for grades
 */
export interface GradeSelectProps extends Omit<SelectInputProps, 'options' | 'onChange' | 'value'> {
  value?: UserGrade;
  onChange: (grade: UserGrade) => void;
  stage?: UserStage;
  placeholder?: string;
}

/**
 * GradeSelect for grade selection
 */
export function GradeSelect({
  value,
  onChange,
  stage,
  placeholder = 'اختر الصف...',
  ...props
}: GradeSelectProps) {
  return (
    <SelectInput
      label="الصف الدراسي"
      options={getGradeOptions(stage)}
      value={value ? value.toString() : ''}
      onChange={(e) => onChange(parseInt(e.target.value) as UserGrade)}
      placeholder={placeholder}
      rtl
      {...props}
    />
  );
}

/**
 * SubjectSelect component
 * Pre-configured select for subjects
 */
export interface SubjectSelectProps extends Omit<SelectInputProps, 'options' | 'showIcons' | 'onChange' | 'value'> {
  value?: Subject;
  onChange: (subject: Subject) => void;
  placeholder?: string;
}

/**
 * SubjectSelect for subject selection
 */
export function SubjectSelect({ value, onChange, placeholder = 'اختر المادة...', ...props }: SubjectSelectProps) {
  return (
    <SelectInput
      label="المادة الدراسية"
      options={getSubjectOptions()}
      value={value || ''}
      onChange={(e) => onChange(e.target.value as Subject)}
      placeholder={placeholder}
      showIcons
      rtl
      {...props}
    />
  );
}

export default SelectInput;
