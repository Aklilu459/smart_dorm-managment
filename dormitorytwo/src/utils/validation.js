export const isValidEmail = (email) => {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const isValidPassword = (password, minLength = 6) => {
  return typeof password === 'string' && password.length >= minLength;
};

export const isRequired = (value) => {
  return typeof value === 'string' && value.trim().length > 0;
};

export const validateLoginForm = ({ identifier, password }) => {
  const errors = {};

  if (!isRequired(identifier)) {
    errors.identifier = 'Email, username, or ID is required.';
  }

  if (!isValidPassword(password)) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
};

export const validateAdminForm = ({ fullname, email, password }) => {
  const errors = {};

  if (!isRequired(fullname)) {
    errors.fullname = 'Full name is required.';
  }

  if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!isValidPassword(password)) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
};
