export const SITE_INFO = {
  name: 'Teach Me Legal',
  tagline: 'Simplifying Law',
  founder: 'Advocate Prashant Jha',
  credentials: 'Practicing Advocate, Supreme Court of India & Delhi High Court',
  city: 'Dwarka, New Delhi',
  region: 'Delhi NCR',
  postalCode: '110059',
  country: 'India',
  countryCode: 'IN',
  email: 'info@teachmelegal.com',
  phone: '+91 94725 68264',
  description:
    "India's legal learning platform led by Supreme Court Advocate Prashant Jha. Structured video courses, statutory question banks, case briefs, and judiciary exam notes.",
};

export function getSiteUrl(request = null) {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    '';

  if (configured.trim()) {
    return configured.trim().replace(/\/+$/, '');
  }

  if (request?.url) {
    try {
      const origin = new URL(request.url).origin;
      if (origin && !origin.includes('0.0.0.0')) {
        return origin.replace(/\/+$/, '');
      }
    } catch {
      // Ignore malformed request URL
    }
  }

  return 'https://teachmelegal.com';
}
