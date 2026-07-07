import { performance } from 'perf_hooks';
import { aggregateThreatReport } from '../services/threatAggregator.service.js';
import { generateAIExplanation } from '../services/aiExplanation.service.js';
import { sendSuccess } from '../utils/response.utils.js';
import { logSecurityScan } from '../middlewares/logger.js';

/**
 * Controller to handle security scan requests in Phase 5
 * POST /api/scan
 */
export const scanUrl = async (req, res, next) => {
  const startTime = performance.now();

  try {
    const { url } = req.body;

    // 1. Execute aggregated threat scans (local, Safe Browsing, VirusTotal, SSL, WHOIS age)
    const report = await aggregateThreatReport(url);

    // 2. Generate AI Explanation from the structured data results
    const aiReport = await generateAIExplanation(report);

    const endTime = performance.now();
    const duration = endTime - startTime;

    // 3. Log the unified threat audit metrics to the command line console
    logSecurityScan(url, report.riskScore, report.riskLevel, duration);

    // 4. Return aggregated payload matching the specifications
    return sendSuccess(res, {
      analysis: {
        url: report.url,
        domain: report.domain,
        riskScore: report.riskScore,
        riskLevel: report.riskLevel,
        confidence: report.confidence,
        localAnalysis: report.localAnalysis,
        googleSafeBrowsing: report.googleSafeBrowsing,
        virusTotal: report.virusTotal,
        ssl: report.ssl,
        domainInfo: report.domainInfo, // WHOIS details
        brandSimilarity: report.brandSimilarity,
        homograph: report.homograph,
        reasons: report.reasons,
        recommendation: report.recommendation
      },
      ai: aiReport // Attach structured AI explanation
    });

  } catch (error) {
    next(error);
  }
};
export default scanUrl;
