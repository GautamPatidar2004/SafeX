import { analyzeUrlStructure } from './urlAnalyzer.service.js';
import { calculateRisk as calculateLocalRisk } from './riskEngine.service.js';
import { checkGoogleSafeBrowsing } from './googleSafeBrowsing.service.js';
import { checkVirusTotal } from './virusTotal.service.js';
import { checkSSL } from './ssl.service.js';
import { getDomainInfo } from './domainInfo.service.js';
import { expandUrl } from './urlExpander.service.js';
import { hasHomographRisk, detectBrandSimilarity } from '../utils/domain.utils.js';

/**
 * Aggregates all threat checks and resolves a unified risk profile.
 * Implements absolute crash-safety: never throws or crashes the server, always yields a valid report.
 * @param {string} url Target URL
 * @returns {Promise<object>} Complete threat report matching specifications
 */
export const aggregateThreatReport = async (url) => {
  try {
    // 1. Normalize and resolve redirection chains
    const resolvedUrl = await expandUrl(url || '');

    // 2. Validate URL structure before parsing to prevent URL constructor crashes
    let parsedUrl;
    try {
      parsedUrl = new URL(resolvedUrl);
    } catch (_) {
      // Return a safe, clean malformed-URL report
      return {
        url: resolvedUrl || url,
        originalUrl: url,
        domain: 'malformed-destination',
        riskScore: 100,
        riskLevel: 'MALICIOUS',
        confidence: 100,
        localAnalysis: {
          protocol: 'unknown',
          https: false,
          ipAddress: false,
          shortened: false,
          keywords: [],
          reasons: ['The URL format is malformed or invalid.']
        },
        googleSafeBrowsing: { status: 'unavailable', isSafe: true },
        virusTotal: { status: 'unavailable', isSafe: true, maliciousCount: 0 },
        ssl: { status: 'unavailable', valid: false },
        domainInfo: { status: 'unavailable', domainAgeDays: 0 },
        brandSimilarity: { similar: false, brand: null },
        homograph: { risk: false },
        reasons: ['The QR code payload contains an invalid URL structure.'],
        recommendation: 'Do not navigate to this location. The decoded parameters contain an invalid URL.'
      };
    }

    // 3. Run local structural analysis
    const localAnalysis = analyzeUrlStructure(resolvedUrl);
    const localRisk = calculateLocalRisk(localAnalysis);

    // 4. Query external databases in parallel
    const [google, vt, ssl, whois] = await Promise.all([
      checkGoogleSafeBrowsing(resolvedUrl).catch((err) => ({ status: 'unavailable', reason: err.message })),
      checkVirusTotal(resolvedUrl).catch((err) => ({ status: 'unavailable', reason: err.message })),
      checkSSL(localAnalysis.hostname).catch((err) => ({ status: 'unavailable', reason: err.message })),
      getDomainInfo(localAnalysis.hostname).catch((err) => ({ status: 'unavailable', reason: err.message }))
    ]);

    let combinedScore = localRisk.riskScore;
    let confidence = 100;
    
    const reasons = [...localRisk.reasons];
    const recommendations = [localRisk.recommendation];

    // 5. Homograph spoofing checks
    const homographDetected = hasHomographRisk(localAnalysis.hostname);
    if (homographDetected) {
      combinedScore += 25;
      reasons.push('IDN Homograph attack detected (domain contains mixed script characters or punycode).');
      recommendations.push('Inspect the domain spelling closely. Mixed characters visual spoofs are designed to mimic trusted websites.');
    }

    // 6. Brand similarity check
    const brandSimilarity = detectBrandSimilarity(localAnalysis.hostname);
    if (brandSimilarity.similar) {
      combinedScore += 35;
      reasons.push(`Brand similarity warning: Domain contains brand term "${brandSimilarity.brand}" but is not the official brand portal.`);
      recommendations.push(`This website is highly suspicious. It impersonates the official brand name of ${brandSimilarity.brand}.`);
    }
    
    // 7. Evaluate Google Safe Browsing
    if (google.status === 'unavailable') {
      confidence -= 15;
    } else if (google.isSafe === false) {
      combinedScore += 60;
      reasons.push(`Google Safe Browsing flagged the site as unsafe (Threat Type: ${google.threatType}).`);
      recommendations.push('Google Safe Browsing identified this as a malicious website.');
    }

    // 8. Evaluate VirusTotal Metrics
    if (vt.status === 'unavailable') {
      confidence -= 15;
    } else {
      if (vt.maliciousCount > 0) {
        combinedScore += 40;
        reasons.push(`VirusTotal engines flagged this site as malicious (${vt.maliciousCount} detections).`);
        recommendations.push('Security engines highly recommend bypassing this domain.');
      }
      if (vt.suspiciousCount > 0) {
        combinedScore += 20;
        reasons.push(`VirusTotal engines flagged this site as suspicious (${vt.suspiciousCount} detections).`);
      }
    }

    // 9. Evaluate SSL Certificate Metrics
    if (ssl.status === 'unavailable' || ssl.error) {
      confidence -= 10;
      if (localAnalysis.isHttps) {
        combinedScore += 15;
        reasons.push('The SSL certificate check failed or could not connect.');
        recommendations.push('The SSL certificate is invalid.');
      }
    } else {
      if (ssl.https) {
        if (!ssl.valid) {
          combinedScore += 15;
          reasons.push('The SSL certificate is invalid or failed verification.');
          recommendations.push('The SSL certificate is invalid.');
        }
        if (ssl.expired) {
          combinedScore += 10;
          reasons.push('The SSL certificate is expired.');
          recommendations.push('The SSL certificate has expired.');
        }
        if (ssl.selfSigned) {
          combinedScore += 15;
          reasons.push('The host uses a self-signed certificate.');
          recommendations.push('Self-signed certificates cannot be verified by standard web authorities.');
        }
      }
    }

    // 10. Evaluate WHOIS Registry Age
    if (whois.status === 'unavailable') {
      confidence -= 10;
    } else {
      const age = whois.domainAgeDays;
      if (age !== undefined) {
        if (age < 7) {
          combinedScore += 30;
          reasons.push(`The domain was registered only ${age} days ago (new domain threat pattern).`);
          recommendations.push(`The domain was registered only ${age} days ago.`);
        } else if (age < 30) {
          combinedScore += 20;
          reasons.push(`The domain was registered only ${age} days ago (recently active domain).`);
          recommendations.push(`The domain was registered only ${age} days ago.`);
        }
      }
    }

    // 11. Core Calculations & Clamping
    const finalRiskScore = Math.min(combinedScore, 100);

    let riskLevel = 'SAFE';
    if (finalRiskScore > 25 && finalRiskScore <= 60) {
      riskLevel = 'SUSPICIOUS';
    } else if (finalRiskScore > 60) {
      riskLevel = 'MALICIOUS';
    }

    const finalConfidence = Math.max(0, confidence);

    // Clean empty defaults
    const uniqueRecommendations = [...new Set(recommendations)]
      .filter(r => r && r.trim() !== '')
      .join(' ');

    return {
      url: resolvedUrl,
      originalUrl: url,
      domain: localAnalysis.domain,
      riskScore: finalRiskScore,
      riskLevel,
      confidence: finalConfidence,
      localAnalysis: {
        protocol: localAnalysis.protocol,
        https: localAnalysis.isHttps,
        ipAddress: localAnalysis.ipAddress,
        shortened: localAnalysis.shortened,
        keywords: localRisk.keywords,
        reasons: localRisk.reasons
      },
      googleSafeBrowsing: google,
      virusTotal: vt,
      ssl,
      domainInfo: whois,
      brandSimilarity: {
        similar: brandSimilarity.similar,
        brand: brandSimilarity.brand
      },
      homograph: {
        risk: homographDetected
      },
      reasons,
      recommendation: uniqueRecommendations || 'No critical threat vectors identified.'
    };

  } catch (globalErr) {
    console.error('[Threat Aggregator Global Fail]', globalErr);
    // Ultimate fallback schema return to guarantee backend service never crashes
    return {
      url,
      originalUrl: url,
      domain: 'unknown-target',
      riskScore: 50,
      riskLevel: 'SUSPICIOUS',
      confidence: 50,
      localAnalysis: { protocol: 'unknown', https: false, ipAddress: false, shortened: false, keywords: [], reasons: [] },
      googleSafeBrowsing: { status: 'unavailable' },
      virusTotal: { status: 'unavailable' },
      ssl: { status: 'unavailable' },
      domainInfo: { status: 'unavailable' },
      brandSimilarity: { similar: false, brand: null },
      homograph: { risk: false },
      reasons: ['Scan pipeline failed to complete. Local threat heuristic calculations were bypassed.'],
      recommendation: 'Proceed with caution. Threat intelligence services are temporarily offline.'
    };
  }
};

export default aggregateThreatReport;
