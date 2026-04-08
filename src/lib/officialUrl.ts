export type SupportedOfficialDomain = 'samsung' | 'lg';

export function parseHostname(rawInput: string): string | null {
  try {
    return new URL(rawInput.trim()).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export function isProbablyUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function detectSupportedOfficialDomain(rawInput: string): SupportedOfficialDomain | null {
  try {
    const parsed = new URL(rawInput.trim());
    const hostname = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname.toLowerCase();

    if (hostname === 'samsung.com' || hostname === 'www.samsung.com') {
      return 'samsung';
    }

    if (hostname === 'lge.co.kr' || hostname === 'www.lge.co.kr') {
      return 'lg';
    }

    if ((hostname === 'samsung.com' || hostname === 'www.samsung.com') && pathname.startsWith('/sec')) {
      return 'samsung';
    }

    return null;
  } catch {
    return null;
  }
}

export function isSupportedOfficialProductUrl(rawInput: string): boolean {
  return detectSupportedOfficialDomain(rawInput) !== null;
}
