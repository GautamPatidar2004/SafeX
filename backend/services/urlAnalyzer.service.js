import { SHORT_URL_DOMAINS } from '../config/constants.js';
import { parseDomainParts } from '../utils/domain.utils.js';

/**
 * Parses and analyzes URL structural attributes
 * @param {string} urlStr 
 * @returns {object} Extracted metadata map
 */
export const analyzeUrlStructure = (urlStr) => {
  const parsed = new URL(urlStr);
  const hostname = parsed.hostname.toLowerCase();

  // 1. Extract domain components (main, sub, TLD)
  const { mainDomain, subdomain, tld } = parseDomainParts(hostname);

  // 2. Identify if URL is shortened
  const isShortened = SHORT_URL_DOMAINS.includes(hostname) || 
                      SHORT_URL_DOMAINS.some(d => hostname.endsWith('.' + d));

  // 3. Identify if host is a raw IP address
  const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  const ipv6Pattern = /^\[?[a-fA-F0-9:]+\]?$/;
  const isIpAddress = ipv4Pattern.test(hostname) || ipv6Pattern.test(hostname);

  // 4. Identify if host is a local loopback
  const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';

  // 5. Build map of query parameters
  const queryParams = {};
  parsed.searchParams.forEach((val, key) => {
    queryParams[key] = val;
  });

  return {
    url: urlStr,
    protocol: parsed.protocol.replace(':', ''),
    hostname: parsed.hostname,
    port: parsed.port || null,
    path: parsed.pathname,
    query: parsed.search || '',
    queryParams,
    fragment: parsed.hash || '',
    isHttps: parsed.protocol === 'https:',
    isHttp: parsed.protocol === 'http:',
    ipAddress: isIpAddress,
    isLocalhost,
    shortened: isShortened,
    domain: hostname,
    domainParts: {
      subdomain,
      mainDomain,
      tld
    }
  };
};
export default analyzeUrlStructure;
