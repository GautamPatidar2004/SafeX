import validator from 'validator';

/**
 * Validates syntax of input URL
 * @param {string} urlStr 
 * @returns {boolean}
 */
export const isValidUrl = (urlStr) => {
  try {
    const parsed = new URL(urlStr);
    // Protocol containment
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
  } catch (_) {
    return false;
  }

  // Syntactic verification via validator library
  return validator.isURL(urlStr, {
    protocols: ['http', 'https'],
    require_protocol: true,
    require_valid_protocol: true,
    allow_underscores: true,
  });
};

/**
 * Express Middleware for Scan API inputs validation
 */
export const validateScanRequest = (req, res, next) => {
  if (!req.body || req.body.url === undefined) {
    return res.status(400).json({
      success: false,
      error: { message: 'Missing request body or "url" parameter.' }
    });
  }

  const { url } = req.body;

  if (typeof url !== 'string') {
    return res.status(400).json({
      success: false,
      error: { message: 'URL parameter must be a string value.' }
    });
  }

  const trimmedUrl = url.trim();

  if (trimmedUrl.length === 0) {
    return res.status(400).json({
      success: false,
      error: { message: 'Empty URL string is not allowed.' }
    });
  }

  if (!isValidUrl(trimmedUrl)) {
    return res.status(400).json({
      success: false,
      error: { message: 'Malformed URL or unsupported protocol (only HTTP and HTTPS are allowed).' }
    });
  }

  // Clean data pass-through
  req.body.url = trimmedUrl;
  next();
};
