import morgan from 'morgan';

// Create a custom morgan logger instance
morgan.token('timestamp', () => {
  return new Date().toISOString();
});

export const requestLogger = morgan(
  '[:timestamp] :method :url :status :res[content-length] - :response-time ms'
);

/**
 * Audit Logger helper to log parsed URL threat scans
 * @param {string} url Scanned address
 * @param {number} score Risk engine score
 * @param {string} level Risk level severity label
 * @param {number} duration Response process duration in ms
 */
export const logSecurityScan = (url, score, level, duration) => {
  const timestamp = new Date().toISOString();
  const levelColors = {
    'Safe': '\x1b[32mSAFE\x1b[0m',
    'Suspicious': '\x1b[33mSUSPICIOUS\x1b[0m',
    'High Risk': '\x1b[31mHIGH RISK\x1b[0m'
  };

  const colorLevel = levelColors[level] || level;
  
  console.log(
    `[${timestamp}] [AUDIT] Scanned: ${url} | Risk: ${score}/100 [${colorLevel}] | Process Time: ${duration.toFixed(2)}ms`
  );
};
export default requestLogger;
