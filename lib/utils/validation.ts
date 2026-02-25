// Validation Utilities

export class Validator {
  static isEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static isRequired(value: any): boolean {
    if (value === null || value === undefined) return false;
    if (typeof value === 'string') return value.trim().length > 0;
    return true;
  }

  static minLength(value: string, min: number): boolean {
    return value.length >= min;
  }

  static maxLength(value: string, max: number): boolean {
    return value.length <= max;
  }

  static isNumber(value: any): boolean {
    return !isNaN(parseFloat(value)) && isFinite(value);
  }

  static isPositive(value: number): boolean {
    return value > 0;
  }

  static isInRange(value: number, min: number, max: number): boolean {
    return value >= min && value <= max;
  }

  static isOneOf(value: any, options: any[]): boolean {
    return options.includes(value);
  }

  static validateObject(data: any, rules: ValidationRules): ValidationResult {
    const errors: Record<string, string> = {};

    for (const [field, fieldRules] of Object.entries(rules)) {
      const value = data[field];

      if (fieldRules.required && !this.isRequired(value)) {
        errors[field] = `${field} is required`;
        continue;
      }

      if (value && fieldRules.email && !this.isEmail(value)) {
        errors[field] = `${field} must be a valid email`;
      }

      if (value && fieldRules.minLength && !this.minLength(value, fieldRules.minLength)) {
        errors[field] = `${field} must be at least ${fieldRules.minLength} characters`;
      }

      if (value && fieldRules.maxLength && !this.maxLength(value, fieldRules.maxLength)) {
        errors[field] = `${field} must be at most ${fieldRules.maxLength} characters`;
      }

      if (value && fieldRules.oneOf && !this.isOneOf(value, fieldRules.oneOf)) {
        errors[field] = `${field} must be one of: ${fieldRules.oneOf.join(', ')}`;
      }

      if (value && fieldRules.custom) {
        const customError = fieldRules.custom(value);
        if (customError) {
          errors[field] = customError;
        }
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  }
}

export interface ValidationRules {
  [field: string]: {
    required?: boolean;
    email?: boolean;
    minLength?: number;
    maxLength?: number;
    oneOf?: any[];
    custom?: (value: any) => string | null;
  };
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export default Validator;
