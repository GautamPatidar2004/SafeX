import { useState } from 'react';
import { scanUrlEndpoint } from '../services/api';

/**
 * Custom hook for QR scanning state machine management.
 * Ready to consume backend APIs in Phase 2.
 */
export const useScan = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const performScan = async (url) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Phase 2 will execute live backend requests
      // const response = await scanUrlEndpoint(url);
      
      // Phase 1 Mock delay response
      await new Promise((resolve) => setTimeout(resolve, 2000));
      
      const mockResponse = {
        success: true,
        data: {
          url,
          isSafe: url.includes('safe') || !url.includes('paypal'),
          riskScore: url.includes('paypal') ? 92 : 12,
          scannedAt: new Date().toISOString(),
          details: {
            googleSafeBrowsing: { status: url.includes('paypal') ? 'unsafe' : 'clean' },
            virusTotal: { detectionRatio: url.includes('paypal') ? '8/90' : '0/90' },
            aiExplanation: url.includes('paypal') 
              ? 'This URL replicates login frames of financial entities. High probability of phishing vectors.' 
              : 'Target URL is currently registered as active and holds neutral reputations.'
          }
        }
      };

      setResult(mockResponse.data);
      return mockResponse.data;
    } catch (err) {
      setError(err.message || 'Verification pipeline encountered a container crash.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const resetScanner = () => {
    setResult(null);
    setError(null);
    setLoading(false);
  };

  return {
    loading,
    result,
    error,
    performScan,
    resetScanner
  };
};
