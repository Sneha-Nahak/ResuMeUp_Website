export const normalizeUsername = (value = "") => value.normalize("NFC").trim();

export const constrainUsernameInput = (value = "") => {
  const allowedCharacters = Array.from(value.normalize("NFC").replace(/[^\p{L}\p{M}\p{N}]/gu, ""));
  const firstLetterIndex = allowedCharacters.findIndex((character) => /\p{L}/u.test(character));

  return firstLetterIndex < 0
    ? ""
    : allowedCharacters.slice(firstLetterIndex, firstLetterIndex + 50).join("");
};

export const normalizeEmail = (value = "") => value.trim();

export const validateUsername = (value = "") => {
  const username = normalizeUsername(value);
  const length = Array.from(username).length;

  if (!length) return "Enter a username.";
  if (length > 50) return "Your username must be 50 characters or fewer.";
  if (!/^\p{L}[\p{L}\p{M}\p{N}]*$/u.test(username)) {
    return "Start with a letter. Use letters and numbers only, with no spaces or symbols.";
  }
  return "";
};

export const validateEmail = (value = "") => {
  const email = normalizeEmail(value);

  if (!email) return "Enter your email address.";
  const emailInput = document.createElement("input");
  emailInput.type = "email";
  emailInput.required = true;
  emailInput.value = email;

  if (!emailInput.validity.valid) return "Enter a valid email address.";

  const [localPart, domain, ...extraParts] = email.split("@");
  const domainLabels = domain?.split(".") || [];

  if (
    extraParts.length > 0 ||
    !localPart ||
    !domain ||
    domainLabels.length < 2 ||
    domainLabels.some((label) => !label || label.startsWith("-") || label.endsWith("-")) ||
    domainLabels.at(-1).length < 2
  ) {
    return "Enter a complete email address, such as name@example.com.";
  }

  return "";
};

export const validateLoginPassword = (value = "") =>
  value.length ? "" : "Enter your password.";

export const validateSignupPassword = (value = "") => {
  const length = Array.from(value).length;

  if (!length) return "Create a password.";
  if (/\s/u.test(value)) return "Passwords cannot contain spaces.";
  if (length < 8) return "Use at least 8 characters for your password.";
  return "";
};
