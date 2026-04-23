/**
 * @file Form components barrel exports
 * @description Central export point for all form components
 * @module forms
 */

export { default as FormField } from './FormField';
export { CheckboxField, TextAreaField } from './FormField';
export type { FormFieldProps, CheckboxFieldProps, TextAreaFieldProps } from './FormField';

export { default as PasswordInput } from './PasswordInput';
export type { PasswordInputProps } from './PasswordInput';

export { PasswordRequirements } from './PasswordRequirements';
export type { PasswordRequirementsProps } from './PasswordRequirements';

export { TermsCheckbox } from './TermsCheckbox';
export type { TermsCheckboxProps } from './TermsCheckbox';

export { default as SelectInput } from './SelectInput';
export {
  StageSelect,
  GradeSelect,
  SubjectSelect,
  getStageOptions,
  getGradeOptions,
  getSubjectOptions,
} from './SelectInput';
export type {
  SelectInputProps,
  SelectOption,
  StageSelectProps,
  GradeSelectProps,
  SubjectSelectProps,
} from './SelectInput';
