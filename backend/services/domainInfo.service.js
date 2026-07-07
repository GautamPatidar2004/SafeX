import whois from 'whois-json';
import { parse } from 'tldts';

/**
 * Retrieves WHOIS details and calculates domain registration metrics
 * @param {string} hostname Target hostname to query
 * @returns {Promise<object>} WHOIS audit details
 */
export const getDomainInfo = async (hostname) => {
  try {
    // 1. Isolate root domain using tldts (e.g. secure.paytm.com -> paytm.com)
    const tldParsed = parse(hostname);
    const domain = tldParsed.domain || hostname;

    if (!domain || hostname === 'localhost' || hostname === '127.0.0.1') {
      return {
        status: 'unavailable',
        reason: 'WHOIS validation bypassed for local hostnames.'
      };
    }

    // 2. Perform WHOIS query
    const rawData = await whois(domain);
    if (!rawData || Object.keys(rawData).length === 0) {
      return {
        status: 'unavailable',
        reason: 'Domain WHOIS registry records empty or unresolvable.'
      };
    }

    // 3. Search keys (WHOIS outputs differ wildly across registries)
    const createdKey = Object.keys(rawData).find((key) => 
      /creation|created|registered|regdate|created_date/i.test(key)
    );
    const registrarKey = Object.keys(rawData).find((key) => 
      /registrar|sponsoring_registrar/i.test(key)
    );
    const nsKey = Object.keys(rawData).find((key) => 
      /nserver|name_server|nameserver/i.test(key)
    );

    const createdVal = createdKey ? rawData[createdKey] : null;
    const registrar = registrarKey ? rawData[registrarKey] : 'Unknown Registrar';
    const nsVal = nsKey ? rawData[nsKey] : 'Unknown';

    let ageDays = 365; // Fallback to safe standard default
    let registrationDate = 'Unknown';

    if (createdVal) {
      // Extract date regex YYYY-MM-DD or standard parse formats
      const cleanDateMatch = createdVal.match(/(\d{4}-\d{2}-\d{2})|(\d{2}-\d{2}-\d{4})/);
      const parsedDate = cleanDateMatch ? new Date(cleanDateMatch[0]) : new Date(createdVal);

      if (!isNaN(parsedDate.getTime())) {
        registrationDate = parsedDate.toISOString().split('T')[0];
        const now = new Date();
        const diffMs = now - parsedDate;
        ageDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
      }
    }

    const nameServers = Array.isArray(nsVal) 
      ? nsVal 
      : typeof nsVal === 'string'
      ? nsVal.split(/[\s,]+/).filter(Boolean)
      : ['Unknown'];

    return {
      registrationDate,
      domainAgeDays: ageDays,
      registrar,
      tld: tldParsed.publicSuffix || '',
      nameServers
    };

  } catch (err) {
    console.error('[WHOIS Error]', err.message);
    return {
      status: 'unavailable',
      reason: err.message
    };
  }
};
export default getDomainInfo;
