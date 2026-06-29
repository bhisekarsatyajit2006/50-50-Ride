exports.validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

exports.validatePhone = (phone) => {
  const re = /^[6-9]\d{9}$/; // Indian phone numbers
  return re.test(phone);
};

exports.validatePassword = (password) => {
  return password.length >= 6;
};