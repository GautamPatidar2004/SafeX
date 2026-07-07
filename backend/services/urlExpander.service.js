import axios from 'axios';

/**
 * Resolves redirect chains for shortened URLs (e.g., bit.ly, t.co) to check the final target
 * @param {string} url The input URL
 * @returns {Promise<string>} The expanded final URL target
 */
export const expandUrl = async (url) => {
  try {
    // Try HEAD request first for fast resolution without body downloads
    const response = await axios.head(url, {
      maxRedirects: 5,
      timeout: 2500,
      headers: {
        'User-Agent': 'SafeQR/1.0.0 (Security Scan Agent)'
      }
    });

    // Axios request request.res.responseUrl captures the final redirected URL
    if (response.request && response.request.res && response.request.res.responseUrl) {
      return response.request.res.responseUrl;
    }
    return url;
  } catch (error) {
    // Fall back to GET request if HEAD is rejected by the server
    try {
      const response = await axios.get(url, {
        maxRedirects: 5,
        timeout: 2500,
        headers: {
          'User-Agent': 'SafeQR/1.0.0 (Security Scan Agent)'
        }
      });
      if (response.request && response.request.res && response.request.res.responseUrl) {
        return response.request.res.responseUrl;
      }
      return url;
    } catch (_) {
      // If resolution fails due to DNS or timeouts, proceed with the original URL
      return url;
    }
  }
};

export default expandUrl;
