const STORAGE_KEY = 'babu22_user_referral_codes_v1';

const BENGALI_TO_LATIN: Record<string, string> = {
  'অ': 'A', 'আ': 'A', 'ই': 'I', 'ঈ': 'I', 'উ': 'U', 'ঊ': 'U', 'ঋ': 'R',
  'এ': 'E', 'ঐ': 'OI', 'ও': 'O', 'ঔ': 'OU',
  'ক': 'K', 'খ': 'KH', 'গ': 'G', 'ঘ': 'GH', 'ঙ': 'N',
  'চ': 'CH', 'ছ': 'CH', 'জ': 'J', 'ঝ': 'JH', 'ঞ': 'N',
  'ট': 'T', 'ঠ': 'TH', 'ড': 'D', 'ঢ': 'DH', 'ণ': 'N',
  'ত': 'T', 'থ': 'TH', 'দ': 'D', 'ধ': 'DH', 'ন': 'N',
  'প': 'P', 'ফ': 'F', 'ব': 'B', 'ভ': 'BH', 'ম': 'M',
  'য': 'J', 'র': 'R', 'ল': 'L', 'শ': 'SH', 'ষ': 'SH', 'স': 'S', 'হ': 'H',
  'ড়': 'R', 'ঢ়': 'RH', 'য়': 'Y', 'ৎ': 'T', 'ং': 'NG', 'ঃ': 'H', 'ঁ': '',
  'া': 'A', 'ি': 'I', 'ী': 'I', 'ু': 'U', 'ূ': 'U', 'ৃ': 'R',
  'ে': 'E', 'ৈ': 'OI', 'ো': 'O', 'ৌ': 'OU', '্': '',
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
  '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

function toLatinNamePrefix(rawName: string): string {
  const trimmed = rawName.trim();
  if (!trimmed) return 'BABU';

  // Take first word / part before email @ or space for a clean recognizable prefix
  const firstSegment = trimmed.split(/[@\s._-]+/).find(Boolean) || trimmed;

  let latin = '';
  for (const ch of firstSegment) {
    if (/[a-zA-Z0-9]/.test(ch)) {
      latin += ch.toUpperCase();
    } else if (BENGALI_TO_LATIN[ch] !== undefined) {
      latin += BENGALI_TO_LATIN[ch];
    }
  }

  const lettersOnly = latin.replace(/[^A-Z0-9]/g, '');
  if (lettersOnly.length >= 2) {
    return lettersOnly.slice(0, 6);
  }

  return 'BABU';
}

function generateRandomSuffix(length = 4): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';

  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const buf = new Uint32Array(length);
    window.crypto.getRandomValues(buf);
    for (let i = 0; i < length; i++) {
      result += alphabet[buf[i] % alphabet.length];
    }
    return result;
  }

  for (let i = 0; i < length; i++) {
    result += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return result;
}

export function getOrGenerateUserReferralCode(params: {
  uid?: string | null;
  displayName?: string | null;
  email?: string | null;
  username?: string | null;
}): string {
  const sourceName =
    params.displayName?.trim() ||
    params.email?.split('@')[0]?.trim() ||
    params.username?.trim() ||
    'BABU';

  const namePrefix = toLatinNamePrefix(sourceName);
  const identity = (params.uid || sourceName.toLowerCase()).trim();
  const cacheKey = `${identity}::${namePrefix}`;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const map: Record<string, string> = raw ? JSON.parse(raw) : {};
    if (map[cacheKey] && typeof map[cacheKey] === 'string') {
      return map[cacheKey];
    }

    const newCode = `${namePrefix}-${generateRandomSuffix(4)}`;
    map[cacheKey] = newCode;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    return newCode;
  } catch {
    return `${namePrefix}-${generateRandomSuffix(4)}`;
  }
}
