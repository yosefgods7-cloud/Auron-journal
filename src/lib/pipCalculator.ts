export type AssetClass = 'FOREX' | 'FOREX_JPY' | 'INDICES' | 'COMMODITIES' | 'CRYPTO';

export const determineAssetClass = (pair: string): AssetClass => {
  const p = pair.toUpperCase().replace(/[^A-Z0-9]/g, '');
  
  if (p.includes('JPY')) return 'FOREX_JPY';
  
  // Specific Index mappings
  if (p.includes('US30') || p.includes('NAS100') || p.includes('NDX') || p.includes('SPX') || p.includes('GER40') || p.includes('UK100') || p.includes('DOW')) {
    return 'INDICES';
  }
  
  // Specific Crypto mappings
  if (p.includes('BTC') || p.includes('ETH') || p.includes('SOL') || p.includes('XRP')) {
    return 'CRYPTO';
  }

  // Commodities
  if (p.includes('XAU') || p.includes('GOLD') || p.includes('XAG') || p.includes('SILVER') || p.includes('OIL') || p.includes('WTI')) {
    return 'COMMODITIES';
  }
  
  // Checking typical FX pairs that weren't JPY
  if (p.match(/^(EUR|GBP|AUD|NZD|USD|CAD|CHF){2}$/)) {
    return 'FOREX';
  }
  
  // Default to Forex logic if unknown
  return 'FOREX';
};

export const calculatePips = (entry: number, exit: number, type: 'LONG' | 'SHORT', pair: string): number => {
  if (!entry || !exit) return 0;
  
  const assetClass = determineAssetClass(pair);
  const distance = type === 'LONG' ? (exit - entry) : (entry - exit);
  
  switch (assetClass) {
    case 'FOREX':
      // standard forex pip is 0.0001 (e.g. EURUSD 1.0500 to 1.0510 is 10 pips)
      return (distance * 10000);
    case 'FOREX_JPY':
      // JPY pairs pip is 0.01 (e.g. USDJPY 150.00 to 150.10 is 10 pips)
      return (distance * 100);
    case 'COMMODITIES':
      // Gold pip is typically 0.1 (so change from 2000.00 to 2001.00 = 10 pips or 100 points)
      return (distance * 10);
    case 'INDICES':
      // For indices like US30, usually 1 point change = 1 pip
      return distance;
    case 'CRYPTO':
      // Crypto is highly variable. We treat $1 change as 1 pip/point for standardisation.
      return distance;
    default:
      return distance;
  }
};
