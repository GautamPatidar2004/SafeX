/**
 * Evaluates raw QR content string and returns its matched type
 * @param {string} text Raw scanned QR text
 * @returns {string} One of: 'Website URL' | 'UPI Payment' | 'WiFi' | 'Email' | 'SMS' | 'Phone Number' | 'Text'
 */
export const determineQrType = (text) => {
  if (!text) return 'Text';
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();

  if (lower.startsWith('upi://')) {
    return 'UPI Payment';
  }

  if (lower.startsWith('wifi:')) {
    return 'WiFi';
  }

  if (lower.startsWith('mailto:') || lower.startsWith('matmsg:')) {
    return 'Email';
  }

  if (lower.startsWith('sms:') || lower.startsWith('smsto:')) {
    return 'SMS';
  }

  if (lower.startsWith('tel:')) {
    return 'Phone Number';
  }

  if (lower.startsWith('http://') || lower.startsWith('https://')) {
    return 'Website URL';
  }

  // Regex pattern to check if text resembles domain hostname e.g. "www.paypal.com"
  const domainPattern = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}(?:\/.*)?$/;
  if (domainPattern.test(trimmed)) {
    return 'Website URL';
  }

  return 'Text';
};

/**
 * Extracts query parameters or schema components from UPI URIs
 * Format: upi://pay?pa=recipient@bank&pn=PayeeName&am=100.00&tn=Note
 * @param {string} text UPI string
 * @returns {object} Extracted metadata values
 */
export const parseUpiQr = (text) => {
  try {
    const cleanUri = text.replace('upi://pay', '');
    const urlParams = new URLSearchParams(cleanUri);
    return {
      payeeName: urlParams.get('pn') || 'Unknown Recipient',
      upiId: urlParams.get('pa') || 'N/A',
      amount: urlParams.get('am') || 'N/A',
      note: urlParams.get('tn') || 'N/A'
    };
  } catch (_) {
    return { payeeName: 'Unknown Recipient', upiId: 'N/A', amount: 'N/A', note: 'N/A' };
  }
};

/**
 * Parses WiFi configurations
 * Format: WIFI:S:SSID;T:WPA;P:PASSWORD;;
 * @param {string} text WiFi string
 * @returns {object} Extracted parameters
 */
export const parseWiFiQr = (text) => {
  const result = { ssid: 'N/A', type: 'None', password: 'N/A' };
  try {
    const parts = text.replace(/^wifi:/i, '').split(';');
    parts.forEach(part => {
      if (part.startsWith('S:')) result.ssid = part.substring(2);
      if (part.startsWith('T:')) result.type = part.substring(2);
      if (part.startsWith('P:')) result.password = part.substring(2);
    });
  } catch (_) {}
  return result;
};

/**
 * Parses Email credentials
 * @param {string} text Email string
 * @returns {object} Extracted fields
 */
export const parseEmailQr = (text) => {
  const result = { recipient: 'N/A', subject: 'N/A', body: 'N/A' };
  try {
    if (text.toLowerCase().startsWith('mailto:')) {
      const url = new URL(text);
      result.recipient = url.pathname || 'N/A';
      result.subject = url.searchParams.get('subject') || 'N/A';
      result.body = url.searchParams.get('body') || 'N/A';
    } else if (text.toLowerCase().startsWith('matmsg:')) {
      const clean = text.replace(/^matmsg:/i, '');
      const parts = clean.split(';');
      parts.forEach(part => {
        if (part.startsWith('TO:')) result.recipient = part.substring(3);
        if (part.startsWith('SUB:')) result.subject = part.substring(4);
        if (part.startsWith('BODY:')) result.body = part.substring(5);
      });
    }
  } catch (_) {}
  return result;
};

/**
 * Parses SMS data
 * Format: sms:12345?body=message
 * @param {string} text SMS string
 * @returns {object} Extracted fields
 */
export const parseSmsQr = (text) => {
  const result = { phone: 'N/A', body: 'N/A' };
  try {
    if (text.toLowerCase().startsWith('sms:')) {
      const clean = text.replace(/^sms:/i, '');
      const parts = clean.split('?');
      result.phone = parts[0] || 'N/A';
      if (parts[1] && parts[1].startsWith('body=')) {
        result.body = decodeURIComponent(parts[1].substring(5));
      }
    } else if (text.toLowerCase().startsWith('smsto:')) {
      const parts = text.substring(6).split(':');
      result.phone = parts[0] || 'N/A';
      result.body = parts.slice(1).join(':') || 'N/A';
    }
  } catch (_) {}
  return result;
};
