import axios from 'axios';

/**
 * Checks a URL against Google Safe Browsing API v4
 * @param {string} url Target URL to inspect
 * @returns {object} Threat analysis result
 */
export const checkGoogleSafeBrowsing = async (url) => {
  const apiKey = process.env.GOOGLE_SAFE_BROWSING_API_KEY;
  if (!apiKey) {
    return { status: 'unavailable', reason: 'API key not configured' };
  }

  try {
    const response = await axios.post(
      `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${apiKey}`,
      {
        client: {
          clientId: 'safeqr-scanner',
          clientVersion: '1.0.0'
        },
        threatInfo: {
          threatTypes: [
            'MALWARE', 
            'SOCIAL_ENGINEERING', 
            'UNWANTED_SOFTWARE', 
            'POTENTIALLY_HARMFUL_APPLICATION'
          ],
          platformTypes: ['ANY_PLATFORM'],
          threatEntryTypes: ['URL'],
          threatEntries: [{ url }]
        }
      },
      { timeout: 5000 }
    );

    const matches = response.data.matches;
    if (matches && matches.length > 0) {
      const match = matches[0];
      return {
        isSafe: false,
        threatType: match.threatType,
        platformType: match.platformType,
        threatEntry: match.threatEntryType,
        threatName: match.threatType
      };
    }

    return {
      isSafe: true,
      threatType: null
    };

  } catch (err) {
    console.error('[Safe Browsing Error]', err.message);
    return { status: 'unavailable', reason: err.message };
  }
};
export default checkGoogleSafeBrowsing;
