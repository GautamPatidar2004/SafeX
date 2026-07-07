/**
 * Domain parsing and threat identification utilities
 */

/**
 * Parses hostname into subdomain, main domain, and top-level domain (TLD)
 * @param {string} hostname 
 * @returns {object} { mainDomain, subdomain, tld }
 */
export const parseDomainParts = (hostname) => {
  if (!hostname) {
    return { mainDomain: '', subdomain: '', tld: '' };
  }

  // Handle IP address hostnames
  const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  const ipv6Pattern = /^\[?[a-fA-F0-9:]+\]?$/;
  if (ipv4Pattern.test(hostname) || ipv6Pattern.test(hostname)) {
    return { mainDomain: hostname, subdomain: '', tld: '' };
  }

  const parts = hostname.split('.');
  if (parts.length === 1) {
    return { mainDomain: hostname, subdomain: '', tld: '' };
  }

  // Check for common double extension TLDs (e.g. co.uk, com.br, edu.au)
  const doubleTlds = ['co', 'com', 'org', 'net', 'gov', 'edu', 'ac', 'mil', 'nom'];
  const lastPart = parts[parts.length - 1];
  const secondLastPart = parts[parts.length - 2];

  let tld = lastPart;
  let mainDomain = secondLastPart;
  let subdomainParts = parts.slice(0, parts.length - 2);

  // If the last component is a country code (length 2) and the second-last is a common category extension
  if (parts.length > 2 && doubleTlds.includes(secondLastPart) && lastPart.length === 2) {
    tld = `${secondLastPart}.${lastPart}`;
    mainDomain = parts[parts.length - 3];
    subdomainParts = parts.slice(0, parts.length - 3);
  }

  return {
    mainDomain: mainDomain || '',
    subdomain: subdomainParts.join('.') || '',
    tld: tld || ''
  };
};

/**
 * Architecture hook for future IDN homograph detection checks.
 * Determines if domain name contains Unicode spoof markers (starts with punycode prefix 'xn--')
 * or has mixed script characters.
 * @param {string} hostname 
 * @returns {boolean} True if homograph risk exists
 */
export const hasHomographRisk = (hostname) => {
  if (!hostname) return false;
  
  const normalized = hostname.toLowerCase();
  
  // Punycode domains indicate localized character sets, which could conceal homoglyphs
  if (normalized.includes('xn--')) {
    return true;
  }

  // Check for non-ASCII characters that might spoof standard characters
  const isAscii = /^[\x00-\x7F]*$/.test(normalized);
  return !isAscii;
};

/**
 * Checks if the hostname is visually/lexically similar to popular brands
 * but resolves to an unofficial domain.
 * @param {string} hostname 
 * @returns {object} { similar: boolean, brand: string|null }
 */
export const detectBrandSimilarity = (hostname) => {
  if (!hostname) return { similar: false, brand: null };

  const parsed = parseDomainParts(hostname);
  const mainDomain = parsed.mainDomain.toLowerCase();

  const officialBrands = {
    'paypal': 'paypal.com',
    'paytm': 'paytm.com',
    'google': 'google.com',
    'microsoft': 'microsoft.com',
    'netflix': 'netflix.com',
    'amazon': 'amazon.com',
    'facebook': 'facebook.com',
    'instagram': 'instagram.com',
    'apple': 'apple.com',
    'meta': 'meta.com',
    'twitter': 'twitter.com',
    'linkedin': 'linkedin.com'
  };

  for (const [brand, officialDomain] of Object.entries(officialBrands)) {
    if (mainDomain.includes(brand) && hostname !== officialDomain && !hostname.endsWith('.' + officialDomain)) {
      return { similar: true, brand };
    }
  }

  return { similar: false, brand: null };
};
