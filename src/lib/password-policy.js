export const PASSWORD_MIN_LENGTH = 6;

export const validateEmail = (email) => {
  if (!email || !email.trim()) return "Email is required.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return "Please enter a valid email address.";
  }
  return null;
};

export const validatePassword = (password) => {
  if (!password) return "Password is required.";
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`;
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter.";
  }
  return null;
};

export const validateName = (name) => {
  if (!name || !name.trim()) return "Full name is required.";
  if (name.trim().length < 2) return "Please enter your full name.";
  return null;
};
