// ─────────────────────────────────────────────────────────────
// Everything the gym must confirm lives in this one file.
// null = not confirmed yet, and the site hides or softens it.
// ─────────────────────────────────────────────────────────────
export const GYM = {
  name: 'نادي المالكي',
  latin: 'MALKI GYM',
  area: 'المالكي، دمشق',
  // The site's address once it has a domain, e.g. 'https://malkigym.com' (no slash at the end).
  // While it is null the build leaves out the sitemap and the tags that need a full address.
  url: null,
  instagram: 'https://www.instagram.com/malki_gym',
  facebook: 'https://www.facebook.com/Malki.Gym',
  maps: 'https://www.google.com/maps/search/?api=1&query=Malki+Gym+Damascus',
  whatsapp: null, // e.g. '9639XXXXXXXX'. Until it is set, WhatsApp opens with the text and no number
  phone: null, // public listings disagree, so ask the owner
  timezone: 'Asia/Damascus',
  capacity: 49, // TODO: ask the owner how many people fit at once
  // 0 = Sunday … 6 = Saturday, from the public FitCircle listing
  hours: { 0: [7, 23], 1: [7, 23], 2: [7, 23], 3: [7, 23], 4: [7, 23], 5: [12, 20], 6: [7, 23] },
}

export const PLANS = [
  { id: 'week', name: 'أسبوعي', price: null, for: 'لمن يزور دمشق أو يريد أن يجرّب قبل أن يلتزم.' },
  { id: 'month', name: 'شهري', price: null, for: 'للتدريب المنتظم، مع تجميد الاشتراك عند السفر أو الامتحانات.' },
  { id: 'family', name: 'عائلي', price: null, for: 'اشتراك واحد للبيت، ولكل فرد بطاقته على موبايله.' },
]

export const wa = (text) => `https://wa.me/${GYM.whatsapp ?? ''}?text=${encodeURIComponent(text)}`
