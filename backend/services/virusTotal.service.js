import axios from 'axios';

/**
 * Encodes a URL to a base64 string without padding, as required by the VirusTotal v3 API
 * @param {string} url 
 * @returns {string} Base64 encoded URL
 */
const getUrlId = (url) => {
  return Buffer.from(url).toString('base64').replace(/=/g, '');
};

/**
 * Checks a URL against the VirusTotal API v3
 * @param {string} url Target URL to inspect
 * @returns {object} VirusTotal report metrics
 */
export const checkVirusTotal = async (url) => {
  const apiKey = process.env.VIRUSTOTAL_API_KEY;
  if (!apiKey) {
    return { status: 'unavailable', reason: 'API key not configured' };
  }

  const urlId = getUrlId(url);

  try {
    const response = await axios.get(
      `https://www.virustotal.com/api/v3/urls/${urlId}`,
      {
        headers: {
          'x-apikey': apiKey
        },
        timeout: 6000
      }
    );

    const attributes = response.data?.data?.attributes;
    if (attributes) {
      const stats = attributes.last_analysis_stats || {};
      const results = attributes.last_analysis_results || {};

      // Filter engine results to only capture details of positive threat hits
      const engineResults = {};
      Object.keys(results).forEach((engine) => {
        const cat = results[engine].category;
        if (cat === 'malicious' || cat === 'suspicious') {
          engineResults[engine] = {
            category: cat,
            result: results[engine].result
          };
        }
      });

      return {
        isSafe: (stats.malicious || 0) === 0 && (stats.suspicious || 0) === 0,
        maliciousCount: stats.malicious || 0,
        suspiciousCount: stats.suspicious || 0,
        harmlessCount: stats.harmless || 0,
        undetectedCount: stats.undetected || 0,
        communityReputation: attributes.reputation || 0,
        categories: attributes.categories || {},
        engineResults
      };
    }

    return { status: 'unavailable', reason: 'Malformed response structure' };

  } catch (err) {
    // If 404, the URL has never been scanned by VirusTotal before, which is treated as clean
    if (err.response && err.response.status === 404) {
      return {
        isSafe: true,
        maliciousCount: 0,
        suspiciousCount: 0,
        harmlessCount: 0,
        undetectedCount: 0,
        communityReputation: 0,
        categories: {},
        engineResults: {},
        note: 'URL not scanned previously on VirusTotal.'
      };
    }

    console.error('[VirusTotal Error]', err.message);
    return { status: 'unavailable', reason: err.message };
  }
};
export default checkVirusTotal;
