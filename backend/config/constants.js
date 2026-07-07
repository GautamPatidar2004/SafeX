/**
 * SafeQR - Threat Engine Constant Weights and Indicators
 */

export const SHORT_URL_DOMAINS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'buff.ly',
  'rebrand.ly',
  'cutt.ly',
  'is.gd',
  'rb.gy',
  'tiny.one'
];

export const SUSPICIOUS_KEYWORDS = [
  'login',
  'verify',
  'wallet',
  'reward',
  'gift',
  'payment',
  'bank',
  'upi',
  'otp',
  'security',
  'password',
  'update',
  'reset',
  'bonus',
  'cash',
  'free',
  'offer',
  'refund',
  'kyc',
  'account'
];

export const RISK_WEIGHTS = {
  HTTP_PROTOCOL: 10,
  IP_ADDRESS: 25,
  URL_SHORTENER: 15,
  SUSPICIOUS_KEYWORD: 5, // each
  VERY_LONG_URL: 10,     // length > 75
  LONG_QUERY: 10,        // query length > 40
  DEEP_PATH: 10,         // path segments > 4 or path length > 50
  SPECIAL_CHAR_AT: 15,   // use of @ symbol in URL
  HEX_VALUE: 10,         // presence of hex character encoding
  ENCODED_CHARS: 5,      // presence of URL percentage encoding
  DOUBLE_SLASH: 10,      // presence of double slash in unexpected places
  MULTIPLE_DOTS: 5       // domain with more than 3 dots
};

export const RISK_LEVELS = {
  SAFE: 'Safe',
  SUSPICIOUS: 'Suspicious',
  HIGH_RISK: 'High Risk'
};
