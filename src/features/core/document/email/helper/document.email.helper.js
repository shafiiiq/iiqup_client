export const parseEmailAddresses = (text) =>
  String(text || '')
    .split(',')
    .map((email) => email.trim())
    .filter((email) => email.includes('@'));

export const extractFirstName = (value) => (value ? value.split('-')[0].trim() : '');