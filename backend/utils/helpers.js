/**
 * Backend Helper Utilities - Phase 1 Placeholder
 */

/**
 * Validates whether a string is a properly formatted URL
 * @param {string} urlStr 
 * @returns {boolean}
 */
export const isValidUrl = (urlStr) => {
  try {
    new URL(urlStr);
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Clean/Sanitize URL string
 * @param {string} urlStr 
 * @returns {string}
 */
export const cleanUrl = (urlStr) => {
  if (!urlStr) return '';
  return urlStr.trim();
};
