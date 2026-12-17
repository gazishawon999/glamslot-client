const CODE_MESSAGES = {
  INVALID_EMAIL_OR_PASSWORD: "Invalid email or password. Please check your details and try again.",
  INVALID_PASSWORD: "Invalid password. Please try again.",
  USER_ALREADY_EXISTS: "An account with this email already exists. Try signing in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists. Try signing in instead.",
  INVALID_EMAIL: "Please enter a valid email address.",
  PASSWORD_TOO_SHORT: "Your password is too short.",
  PASSWORD_TOO_LONG: "Your password is too long.",
  PASSWORD_POLICY_VIOLATION:
    "Password must be at least 6 characters and include at least one uppercase and one lowercase letter.",
  PRIVILEGED_FIELDS_FORBIDDEN: "Some account details cannot be set during registration.",
};

export function getAuthErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  const code = error?.code || error?.error?.code || "";
  const status = error?.status || error?.error?.status;

  if (CODE_MESSAGES[code]) return CODE_MESSAGES[code];
  if (status === 401) return CODE_MESSAGES.INVALID_EMAIL_OR_PASSWORD;
  if (status === 403) return "This account does not have permission to perform that action.";
  if (status === 429) return "Too many attempts. Please wait a moment and try again.";

  const message = error?.message || error?.error?.message;
  if (typeof message === "string" && message.length > 0 && message.length < 200) {
    return message;
  }

  return fallback;
}
