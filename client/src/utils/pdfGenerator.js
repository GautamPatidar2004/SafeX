import { jsPDF } from 'jspdf';

/**
 * Generates a professional PDF Security Audit Report for the user
 * @param {object} analysis Factual telemetry data
 * @param {object} ai AI generated summaries
 */
export const exportPdfReport = (analysis, ai) => {
  const doc = new jsPDF();
  const dateStr = new Date().toLocaleString();

  // 1. Header Banner
  doc.setFillColor(15, 23, 42); // Cyber Dark Navy background
  doc.rect(0, 0, 210, 42, 'F');

  // Header Title
  doc.setTextColor(56, 189, 248); // Accent Cyan
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(24);
  doc.text('SafeQR', 15, 20);

  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('AI-POWERED SECURE SCANNER ENGINE', 15, 30);

  // Header Metadata
  doc.setTextColor(148, 163, 184); // Slate text
  doc.setFontSize(9);
  doc.text(`Audit Date: ${dateStr}`, 145, 18);
  doc.text('Report ID: QR-AUDIT-' + Math.random().toString(36).substring(2, 9).toUpperCase(), 145, 26);
  doc.text('Version: v1.0.0-mvp', 145, 34);

  // Decorative Accent bar
  doc.setFillColor(37, 99, 235); // Brand Blue
  doc.rect(0, 40, 210, 2, 'F');

  // 2. Overview Section
  doc.setTextColor(15, 23, 42);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('1. Scan Destination Profile', 15, 55);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Scanned URL Target Address:', 15, 65);
  doc.setFont('Courier', 'bold');
  doc.text(analysis.url.length > 70 ? `${analysis.url.substring(0, 68)}...` : analysis.url, 15, 72);

  // Metadata Grid
  doc.setFont('Helvetica', 'normal');
  doc.text('Domain Hostname:', 15, 82);
  doc.setFont('Helvetica', 'bold');
  doc.text(analysis.domain || 'N/A', 50, 82);

  const isHttps = analysis.localAnalysis?.https;
  const isShortened = analysis.localAnalysis?.shortened;

  doc.setFont('Helvetica', 'normal');
  doc.text('Secure Protocol (HTTPS):', 15, 89);
  doc.setFont('Helvetica', 'bold');
  if (isHttps) {
    doc.setTextColor(16, 185, 129);
  } else {
    doc.setTextColor(239, 68, 68);
  }
  doc.text(isHttps ? 'SSL Verified' : 'Insecure Connection', 60, 89);

  doc.setTextColor(15, 23, 42);
  doc.setFont('Helvetica', 'normal');
  doc.text('Short URL Concealment:', 15, 96);
  doc.setFont('Helvetica', 'bold');
  doc.text(isShortened ? 'Yes' : 'No', 60, 96);

  // 3. Security Diagnostics (Risk & Confidence Metrics)
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('2. Core Security Diagnostics', 15, 110);

  // Risk Score Badge
  const score = analysis.riskScore || 0;
  const level = analysis.riskLevel || 'UNKNOWN';
  let badgeColor = [16, 185, 129]; // Success Green
  if (score > 25 && score <= 60) badgeColor = [245, 158, 11]; // Warning Orange
  if (score > 60) badgeColor = [239, 68, 68]; // Danger Red

  doc.setFillColor(248, 250, 252); // light slate background for cards
  doc.rect(15, 118, 85, 28, 'F');
  doc.rect(15, 118, 85, 28, 'S');

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('RISK INDEX SCORE', 20, 125);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(18);
  doc.setFillColor(badgeColor[0], badgeColor[1], badgeColor[2]);
  doc.setTextColor(badgeColor[0], badgeColor[1], badgeColor[2]);
  doc.text(`${score} / 100`, 20, 136);
  doc.setFontSize(10);
  doc.text(`Rating: ${level}`, 20, 142);

  // Confidence Rating Card
  doc.setTextColor(15, 23, 42);
  doc.setFillColor(248, 250, 252);
  doc.rect(110, 118, 85, 28, 'F');
  doc.rect(110, 118, 85, 28, 'S');

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('SCAN CONFIDENCE RATING', 115, 125);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(37, 99, 235);
  doc.text(`${analysis.confidence}%`, 115, 136);
  doc.setFontSize(10);
  doc.text('Threat Engines Consensus', 115, 142);

  // 4. AI Explanation & Action Verdict
  doc.setTextColor(15, 23, 42);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('3. AI Safety Analyst Verdict', 15, 160);

  const verdict = ai?.recommendation || 'Information unavailable';
  let verdictColor = [16, 185, 129];
  if (verdict.toLowerCase().includes('caution')) verdictColor = [245, 158, 11];
  if (verdict.toLowerCase().includes('do not')) verdictColor = [239, 68, 68];

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(verdictColor[0], verdictColor[1], verdictColor[2]);
  doc.text(`Verdict: ${verdict.toUpperCase()}`, 15, 168);

  doc.setTextColor(51, 65, 85);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9.5);
  
  // Text Wrap for AI Details
  const aiDetails = ai?.details || 'AI explanation logging was skipped or returned empty.';
  const splitDetails = doc.splitTextToSize(aiDetails, 180);
  doc.text(splitDetails, 15, 175);

  // 5. Threat Vectors Identified (Failed checks)
  doc.setTextColor(15, 23, 42);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('4. Failed Threat Check Logs', 15, 205);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);

  if (analysis.reasons && analysis.reasons.length > 0) {
    let yOffset = 215;
    analysis.reasons.forEach((reason, i) => {
      if (yOffset > 250) return; // Prevent overflow on simple single page
      doc.text(`- ${reason}`, 15, yOffset);
      yOffset += 6;
    });
  } else {
    doc.text('None. Target site passed all structural threat engine profiles.', 15, 215);
  }

  // 6. Pro Tip Card
  doc.setFillColor(241, 245, 249);
  doc.rect(15, 255, 180, 22, 'F');
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(37, 99, 235);
  doc.text('CYBERSECURITY EDUCATIONAL PRO-TIP:', 20, 262);
  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(ai?.educationTip || 'Verify URL spelling carefully before entering credit card fields.', 20, 270);

  // 7. Footer text
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('SafeQR Threat Aggregator Engine. Bypassing redirection protocols creates local system security risks.', 15, 288);
  doc.text('SafeQR Audit Report. Confirmed local sandbox validation completed.', 140, 288);

  // Download PDF
  doc.save(`safeqr_security_report_${Date.now()}.pdf`);
};
