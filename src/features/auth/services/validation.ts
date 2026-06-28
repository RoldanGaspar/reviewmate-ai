import { LoginFormValues, RegisterFormValues } from "../types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const authValidation = {
  validateLogin: (values: LoginFormValues) => {
    const errors: Record<string, string> = {};

    if (!values.email?.trim()) {
      errors.email = "Email address is required";
    } else if (!EMAIL_REGEX.test(values.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!values.password) {
      errors.password = "Password is required";
    } else if (values.password.length < 6) {
      errors.password = "Password must be at least 6 characters long";
    }

    return {
      errors,
      isValid: Object.keys(errors).length === 0,
    };
  },

  validateRegister: (values: RegisterFormValues) => {
    const errors: Record<string, string> = {};

    if (!values.name?.trim()) {
      errors.name = "Full Name is required";
    } else if (values.name.trim().length < 2) {
      errors.name = "Full Name must be at least 2 characters";
    }

    if (!values.email?.trim()) {
      errors.email = "Email address is required";
    } else if (!EMAIL_REGEX.test(values.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!values.password) {
      errors.password = "Password is required";
    } else if (values.password.length < 6) {
      errors.password = "Password must be at least 6 characters long";
    }

    if (!values.confirmPassword) {
      errors.confirmPassword = "Please confirm your password";
    } else if (values.password !== values.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }

    return {
      errors,
      isValid: Object.keys(errors).length === 0,
    };
  },
};
