export type AssetClass = 'FOREX' | 'FOREX_JPY' | 'INDICES' | 'COMMODITIES' | 'CRYPTO';

export const determineAssetClass = (pair: string): AssetClass => {
  const p = pair.toUpperCase();
  if (p.includes('JPY')) return 'FOREX_JPY';
  if (p.includes('USD') || p.includes('EUR') || p.includes('GBP') || p.includes('AUD') || p.includes('CAD') || p.includes('CHF') || p.includes('NZD')) {
    if (p.includes('BTC') || p.includes('ETH') || p.includes('SOL')) return 'CRYPTO';
    if (p.includes('XAU') || p.includes('XAG') || p.includes('OIL') || p.includes('WTI')) return 'COMMODITIES';
    return 'FOREX';
  }
  
  if (p.includes('US30') || p.includes('NAS100') || p.includes('SPX') || p.includes('GER40') || p.includes('UK100')) return 'INDICES';
  if (p.includes('XAU') || p.includes('XAG')) return 'COMMODITIES';
  if (p.includes('BTC') || p.includes('ETH')) return 'CRYPTO';
  
  // Default to Forex logic if unknown
  return 'FOREX';
};

export const calculatePips = (entry: number, exit: number, type: 'LONG' | 'SHORT', pair: string): number => {
  if (!entry || !exit) return 0;
  
  const assetClass = determineAssetClass(pair);
  let distance = type === 'LONG' ? (exit - entry) : (entry - exit);
  
  switch (assetClass) {
    case 'FOREX':
      // standard forex pip is 0.0001
      return (distance * 10000);
    case 'FOREX_JPY':
      // JPY pairs pip is 0.01
      return (distance * 100);
    case 'COMMODITIES':
      // Gold pip is typically 0.1 (so distance * 10)
      return (distance * 10);
    case 'INDICES':
    case 'CRYPTO':
      // Points represent pips for indices and crypto primarily
      return distance;
    default:
      return distance;
  }
};
