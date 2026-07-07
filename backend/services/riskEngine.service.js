import { RISK_WEIGHTS, SUSPICIOUS_KEYWORDS, RISK_LEVELS } from '../config/constants.js';
import { hasHomographRisk } from '../utils/domain.utils.js';

/**
 * Evaluates parsed URL features against local threat heuristics
 * @param {object} analysis Structural metadata from urlAnalyzer
 * @returns {object} Score, level, keywords, length metrics, reason logs, and recommendation texts
 */
export const calculateRisk = (analysis) => {
  let score = 0;
  const reasons = [];
  const recommendations = [];
  const detectedKeywords = [];

  // 1. Evaluate Protocol (HTTP vs HTTPS)
  if (analysis.isHttp) {
    score += RISK_WEIGHTS.HTTP_PROTOCOL;
    reasons.push('The website uses HTTP instead of HTTPS, transmitting data in plain unencrypted text.');
    recommendations.push('Avoid inputting passwords or financial credentials on HTTP sites since connections are susceptible to sniffing.');
  }

  // 2. Evaluate IP Host References
  if (analysis.ipAddress) {
    score += RISK_WEIGHTS.IP_ADDRESS;
    reasons.push('The URL references a raw numeric IP address instead of an authenticated domain name.');
    recommendations.push('Exercise caution: raw IP hosts are commonly deployed by attackers to evade DNS reputation blocks.');
  }

  // 3. Evaluate Link Shorteners
  if (analysis.shortened) {
    score += RISK_WEIGHTS.URL_SHORTENER;
    reasons.push('The link uses a known URL shortening domain which masks the true target destination.');
    recommendations.push('Inspect the target carefully: shorteners are frequently used to camouflage malicious links.');
  }

  // 4. Evaluate Suspicious Authority Keywords
  const lowercaseUrl = analysis.url.toLowerCase();
  SUSPICIOUS_KEYWORDS.forEach((keyword) => {
    if (lowercaseUrl.includes(keyword)) {
      detectedKeywords.push(keyword);
      score += RISK_WEIGHTS.SUSPICIOUS_KEYWORD;
    }
  });

  if (detectedKeywords.length > 0) {
    reasons.push(`The URL contains threat-sensitive or authority keywords: ${detectedKeywords.join(', ')}.`);
    recommendations.push('Verify that this is indeed the official domain of the brand. Threat actors use keyword baits to deceive victims.');
  }

  // 5. Evaluate Length Ratios
  const urlLen = analysis.url.length;
  const domLen = analysis.domain.length;
  const pathLen = analysis.path.length;
  const queryLen = analysis.query.length;

  if (urlLen > 75) {
    score += RISK_WEIGHTS.VERY_LONG_URL;
    reasons.push('The total URL string length is unusually long (exceeds 75 characters).');
    recommendations.push('Confirm that the URL is not storing hidden redirects or complex parameter chains.');
  }

  if (queryLen > 40) {
    score += RISK_WEIGHTS.LONG_QUERY;
    reasons.push('The URL query parameters are unusually long.');
  }

  const pathSegments = analysis.path.split('/').filter(s => s !== '');
  if (pathSegments.length > 4 || pathLen > 50) {
    score += RISK_WEIGHTS.DEEP_PATH;
    reasons.push('The URL path directory nesting is unusually deep.');
  }

  // 6. Evaluate Special Characters
  const atCount = (analysis.url.match(/@/g) || []).length;
  const percentCount = (analysis.url.match(/%/g) || []).length;
  const underscoreCount = (analysis.url.match(/_/g) || []).length;
  const dashCount = (analysis.url.match(/-/g) || []).length;
  const equalCount = (analysis.url.match(/=/g) || []).length;
  const dotCount = (analysis.hostname.match(/\./g) || []).length;
  const doubleSlashInPath = /\/\//.test(analysis.path);

  if (atCount > 0) {
    score += RISK_WEIGHTS.SPECIAL_CHAR_AT;
    reasons.push('The URL contains the "@" character, which tells browsers to ignore preceding text and redirect to text after it.');
    recommendations.push('Do not trust branding before the "@" sign. The browser navigates exclusively to the domain name listed AFTER the "@".');
  }

  if (percentCount > 2) {
    score += RISK_WEIGHTS.ENCODED_CHARS;
    reasons.push('The URL path incorporates multiple percentage-encoded characters (potential evasion tactic).');
  }

  if (dotCount > 3) {
    score += RISK_WEIGHTS.MULTIPLE_DOTS;
    reasons.push('The domain hostname contains an excessive amount of subdomains or dots.');
    recommendations.push('Ensure the hostname is not spoofing a trusted service by stacking subdomains (e.g., google.com.attacker.com).');
  }

  if (doubleSlashInPath) {
    score += RISK_WEIGHTS.DOUBLE_SLASH;
    reasons.push('The path parameters contain unexpected double slashes.');
  }

  // 7. Evaluate Hexadecimal Sequences
  const hasHexSeq = /%[0-9a-fA-F]{2}/.test(analysis.url);
  if (hasHexSeq) {
    score += RISK_WEIGHTS.HEX_VALUE;
    reasons.push('The URL is using hex-encoded string injections.');
  }

  // 8. Evaluate Long Random Strings (Complexity/Entropy indicator)
  const hasLongRandomSegment = pathSegments.some(segment => {
    return segment.length > 25 && /[0-9]/.test(segment) && /[a-zA-Z]/.test(segment);
  });
  if (hasLongRandomSegment) {
    score += RISK_WEIGHTS.RANDOM_STRING;
    reasons.push('The URL contains long, alphanumeric random hashes inside path parameters.');
    recommendations.push('Proceed with caution: random hashes in paths are often used for credential theft tracking.');
  }

  // 9. homograph risk check
  if (hasHomographRisk(analysis.hostname)) {
    score += 15; // Homograph weight
    reasons.push('The domain name has mixed script characters or punycode markers (potential IDN Homograph spoof attack).');
    recommendations.push('Closely examine the domain spelling. Letters from other alphabets may be used to visually mimic trusted sites.');
  }

  // Cap risk score at 100
  const finalScore = Math.min(score, 100);

  // Set Severity Level
  let riskLevel = RISK_LEVELS.SAFE;
  if (finalScore > 25 && finalScore <= 60) {
    riskLevel = RISK_LEVELS.SUSPICIOUS;
  } else if (finalScore > 60) {
    riskLevel = RISK_LEVELS.HIGH_RISK;
  }

  // Set default advice if no alerts
  if (recommendations.length === 0) {
    recommendations.push('SafeQR local engine did not identify any immediate threat patterns. Always verify the domain spelling before submitting data.');
  }

  return {
    riskScore: finalScore,
    riskLevel,
    reasons,
    keywords: detectedKeywords,
    length: {
      urlLength: urlLen,
      domainLength: domLen,
      pathLength: pathLen,
      queryLength: queryLen
    },
    recommendation: recommendations.join(' ')
  };
};
export default calculateRisk;
