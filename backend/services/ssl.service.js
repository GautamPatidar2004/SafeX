import tls from 'tls';

/**
 * Validates SSL/TLS certificate for a given hostname
 * @param {string} hostname Target hostname to verify
 * @returns {Promise<object>} Parsed certificate details
 */
export const checkSSL = (hostname) => {
  return new Promise((resolve) => {
    // By-pass for local loopbacks
    if (!hostname || hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
      return resolve({
        valid: false,
        https: false,
        error: 'Local loopback/IP host. SSL validation bypassed.'
      });
    }

    const options = {
      host: hostname,
      port: 443,
      servername: hostname, // Enables SNI (Server Name Indication)
      rejectUnauthorized: false, // We accept unauthorized certificates so we can inspect them
      timeout: 5000
    };

    let socket;
    try {
      socket = tls.connect(options, () => {
        const cert = socket.getPeerCertificate();

        if (!cert || Object.keys(cert).length === 0) {
          resolve({
            valid: false,
            https: false,
            error: 'Failed to retrieve peer certificate.'
          });
          socket.destroy();
          return;
        }

        const authorized = socket.authorized;
        const authError = socket.authorizationError;

        const validFrom = cert.valid_from;
        const validTo = cert.valid_to;
        const issuer = cert.issuer ? (cert.issuer.CN || cert.issuer.O || 'Unknown Issuer') : 'Unknown Issuer';

        // Calculate days remaining
        const validToDate = new Date(validTo);
        const now = new Date();
        const timeDiff = validToDate.getTime() - now.getTime();
        const daysRemaining = Math.ceil(timeDiff / (1000 * 3600 * 24));
        const expired = timeDiff < 0;

        // Check if certificate is self-signed (Issuer details match Subject details)
        const selfSigned = cert.issuer && cert.subject && 
                           cert.issuer.CN === cert.subject.CN && 
                           (cert.issuer.O === cert.subject.O || !cert.issuer.O);

        resolve({
          valid: authorized,
          https: true,
          expired,
          selfSigned,
          issuer,
          validFrom,
          validTo,
          daysRemaining: expired ? 0 : daysRemaining,
          authError: authError || null
        });

        socket.destroy();
      });

      socket.on('error', (err) => {
        resolve({
          valid: false,
          https: false,
          error: err.message
        });
        if (socket) socket.destroy();
      });

      socket.on('timeout', () => {
        resolve({
          valid: false,
          https: false,
          error: 'Connection request timeout.'
        });
        if (socket) socket.destroy();
      });

    } catch (err) {
      resolve({
        valid: false,
        https: false,
        error: err.message
      });
      if (socket) socket.destroy();
    }
  });
};
export default checkSSL;
