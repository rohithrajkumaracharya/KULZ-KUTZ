export interface SalonService {
  id: string;
  name: string;
  shortTitle: string;
  price: string;
  duration: string;
  shortDesc: string;
  fullDesc: string;
  image: string;
  imageAlt: string;
  objectPosition?: 'center' | 'top';
  category: 'Hair' | 'Bridal & Makeup' | 'Skin' | 'Grooming';
}

export interface HairShade {
  id: string;
  name: string;
  shortName: string;
  shortNote: string;
  note: string;
  swatchColor: string;
  image: string;
}

export interface Stylist {
  id: string;
  name: string;
  role: string;
  shortRole: string;
  specialty: string;
  image: string;
  imageAlt: string;
}

export const SALON_INFO = {
  brand: 'Kurlz & Kutz',
  fullName: 'Kurlz & Kutz Unisex Salon',
  locationBadge: 'Vijayanagar 2nd Stage · Mysuru',
  shortLocation: 'Vijayanagar · Mysuru',
  ratingText: '4.9 ★ · 191+ Reviews',
  ratingShort: '4.9 ★ (191 Reviews)',
  addressShort: '61, opp. HP petrol bunk, Mahadeshwara Layout · Open 10 AM – 8 PM',
  addressFull:
    '61, opp. HP petrol bunk, Mahadeshwara Layout, Vijay Nagar 2nd Stage, Vijayanagar, Mysuru, Karnataka 570016',
  hours: 'Monday – Sunday: 10:00 AM – 8:00 PM',
  hoursShort: '10 AM – 8 PM · Mysuru',
  phoneDisplay: '+91 72594 82472',
  phoneHref: 'tel:+917259482472',
  whatsappNumber: '917259482472',
  instagramHandle: '@kurlzandkutz.mysuru',
  instagramUrl: 'https://instagram.com/kurlzandkutz.mysuru',
  whatsappUrl:
    'https://wa.me/917259482472?text=Hi%20Kurlz%20%26%20Kutz!%20I%27d%20like%20to%20enquire%20about%20an%20appointment.',
  mapsUrl: 'https://maps.google.com/?q=Kurlz+%26+Kutz+Unisex+Salon+Vijayanagar+Mysuru',
};

export const CINEMA_IMAGES = {
  sanctuary: '/src/assets/images/cinema_salon_sanctuary_1798526204058.jpg',
  doors: '/src/assets/images/cinema_salon_doors_1798526204488.jpg',
  gloss: '/src/assets/images/cinema_ritual_gloss_1798526203911.jpg',
};

export const SERVICES: SalonService[] = [
  {
    id: 'signature-haircut',
    name: 'Signature Haircut & Styling',
    shortTitle: 'Signature Haircut',
    price: 'Price on Consultation',
    duration: '45 min',
    shortDesc: 'Precision unisex cut and blow-dry finish.',
    fullDesc:
      'Precision unisex cut, relaxing wash, and structured blow-dry tailored to your natural hair texture, growth pattern, and face shape.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDizpRs-wztHvr5bfjlWntZ2JQcAYzV2bc8hPR0W4XZWAqPa--2iXmlVJBVF3VpV5o39TVWWVithj4NE6PV_rLcNGhzvZ13WH8m4AfCYM8wjx_OenW1EmyXwgWG1rP3Pskc270aQTjCCzXUK7NfJWvmGloIPOsU_PRE4imND8CnDmoaGsvO5Dumh6aAULakiWdN0MpbJLVYmkjwsPPevvMQrRUFWaZiiEe7v9JOuilIW3VKAnqR1ZJA6wg',
    imageAlt: 'Signature Haircut and Styling',
    category: 'Hair',
  },
  {
    id: 'hd-makeup',
    name: 'HD Finish Make Up',
    shortTitle: 'HD Finish Make Up',
    price: '₹ 2,100 onwards',
    duration: '75 min',
    shortDesc: 'Camera-ready bridal & party glam.',
    fullDesc:
      'High-definition luminous makeup crafted for weddings, receptions, and special evenings in Mysuru with long-wear skin prep and subtle contouring.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrCqjT1k1j9aE8aAe32XgPEtnTuQkLNA3PA0GKtWbg7EQgWuzFJ5AJKsejmnkhjI-srKl00UDnJ7xIqS27OlUxX3OXcFUmRMrv1XpuMzJR8nxobBYj1lLFhW_5W0CSMx_xSGcKWEEqlVoDNxbwTsmjFbZxEtopS2RxzJ3ACMj28qajNr8v0xADIs63-h4O9mIBpudeU-l-5Y9qpDeHGOOc5v_Q0DqU0btnS1aDLTrZydWeLndPxfbxjLhw',
    imageAlt: 'HD Finish Make Up',
    category: 'Bridal & Makeup',
  },
  {
    id: 'yuzu-facial',
    name: 'Yuzu Vitamin Glow Facial',
    shortTitle: 'Yuzu Glow Facial',
    price: '₹ 2,000 onwards',
    duration: '60 min',
    shortDesc: 'Vitamin-rich glow ritual for women.',
    fullDesc:
      'Brightening botanical facial ritual featuring gentle exfoliation, vitamin-C serum infusion, and cooling lymphatic massage for deep hydration.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBrX6KSAkkmSydCZFj1_9mqvIj7p35XFcbfpAEL1r1YXW7jn-EiD0NFO_WcW3xpkbhnk77XIenFSIQP_ULOK2UWJJtRc01XcAmaH-MNECwspxrlUcC8_iqRrM4nZvy7sY0_J_S6qbI0enaR00Tje3hdFLDURrrmP69blVsQJ04Vm_i6J4vceN64GDQWryPFxBz7Uj--gkKgiGZ70HLdJ-GgX-zslrlsaE8KOT6uwEeV28VgabPPqCmYkA',
    imageAlt: 'Yuzu Vitamin Glow Facial',
    category: 'Skin',
  },
  {
    id: 'balayage-colour',
    name: 'Balayage & Global Colour',
    shortTitle: 'Balayage & Colour',
    price: 'Price on Consultation',
    duration: '120 min',
    shortDesc: 'Dimensional gloss and custom shade blends.',
    fullDesc:
      'Custom dimensional balayage, seamless root touch-ups, and mirror-shine gloss toning formulated with gentle ammonia-free colour systems.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBW5FVAHeE3rsIaIHRfUGdKZvL11qgEWzyF4myHZfbFULltb6em1bzNWilxwXjf9hLkRZX0OHvniItC_TEtCKCWjuUn4AfwfJUG2KEuSBr_EnXpLz1_p9g8IQjpji7x2Ws07Uh0H-A0uYimY9r4leEkQc1ix3owTPU0vgQAvaFZGfcXLtNWFC32UAa9G8_bYdiWVemof8s0RSs4UUVjxlVjiYOwRzLxsObO1jVzT_ObNqepp2YKnXQnKw',
    imageAlt: 'Balayage and Global Colour',
    category: 'Hair',
  },
  {
    id: 'massage-shave',
    name: 'Head Massage & Beard Shave',
    shortTitle: 'Massage & Shave',
    price: '₹ 240 / ₹ 180 onwards',
    duration: '30 min',
    shortDesc: 'Soothing scalp ritual and crisp beard care.',
    fullDesc:
      'Relaxing aromatic oil head massage (₹ 240 onwards) paired with a crisp hot-towel beard shave and soothing post-shave balm (₹ 180 onwards).',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDVTqHib2Cz3p4wb6b-h3P5ZedIXBuZ9hiqQ2njwzASoo0tsuv_5aoFaka0qGQEKVtd3Mn2MMJeVoQVOj0ygyYdAqoXScbrnY3X6VdrboNKlFTkUn8KqLwKlz9LP3QTfJ4yCgKo1VqGwB_ZMrchZlnI2Mi6Yig542IMtjJzaim9sKHprqG-MTH6E9QyTwHk-vryLlZmlU86vtuBRZywklkv2JYZ7j572A2NbJXvonGK1wcIlA',
    imageAlt: 'Head Massage and Beard Shave',
    objectPosition: 'top',
    category: 'Grooming',
  },
];

export const TRANSFORM_IMAGES = {
  before:
    'https://lh3.googleusercontent.com/aida/ALJJyrABsl7f6lqb2mLCRbEA2SoXPTKsMPRHpFJuXBjzPQFiKUxbRetxHNpXtkjGcZO6YPU5m_GjG_2lz2fPoN8c-d5ItSahQD5qQT6V2SX9msc4aCM8ChTPjWAf0E-Pz3yjLQ1JBCxpL8RxRaWY9MltvXmD6pJBcDPLwr8s7DNbM_kyuSCS4orLvbrVzAYC8hYvCy7sBpaXkAeLNQ0sj-0FYTncS1fvtrsLAL45Nh81AjHhtwks3AcXpYRJZ7Q',
  after:
    'https://lh3.googleusercontent.com/aida/ALJJyrDUkVBX7D82kofJ5OR7mfn_3m0uNfywEfnUGTZc7JlpNjBndKafSgO8WfbUARLVZSFA6waVheZzvGJmaW8BdXp3Hop7CUdIl_Wc2gVj6D3FLJQgVF5io_t1NHUf_xufHlY8Um5RHbS7kzlMv2-qYDgHYbIVGm9Gy6FX9A9uBH0elOmMQJOSr0KeQB0GRU0KnJuTX1Y3FpAla6OLSiixOuGLVIOFhDUHoQbLkr3Ikdb4iTnJE2WH_ffWJg',
};

export const HAIR_SHADES: HairShade[] = [
  {
    id: 'espresso',
    name: 'Deep Espresso',
    shortName: 'Espresso',
    shortNote: 'Mirror brunette',
    note: 'Rich mirror-shine dark brunette',
    swatchColor: '#24102F',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBd3-sI3WuAbEvqYAd65kghKnLC8iNAw01MkqtvtMhiflu62ZyMKwwyFuKoxTLDLxL5JDLjFeZP8EmzXGc70e5b2_4a6kLsHwV9Ph8oa7OAM5lTnI62DDFQDRPpA502ak6uKhR6BN6zPc0NWBoZlPsAprvTpYrsvQxakWP9IxXM6oVLVsgnwi9l4BmvmB7V-0odTnLFv0fZXrv02wnMzQ7sQ6-Sk9uLQZwEv0A6k0dUdDKRFkNFtafSwQ',
  },
  {
    id: 'orchid',
    name: 'Plum Orchid',
    shortName: 'Orchid',
    shortNote: 'Violet-rose',
    note: 'Velvet violet-rose dimension',
    swatchColor: '#A32C81',
    image: '/src/assets/images/shade_orchid_1798524096527.jpg',
  },
  {
    id: 'champagne',
    name: 'Honey Champagne',
    shortName: 'Honey',
    shortNote: 'Warm balayage',
    note: 'Sunlit warm blonde balayage',
    swatchColor: '#FFD8EB',
    image: '/src/assets/images/shade_champagne_1798524096575.jpg',
  },
  {
    id: 'auburn',
    name: 'Copper Auburn',
    shortName: 'Auburn',
    shortNote: 'Cinnamon gloss',
    note: 'Warm cinnamon-spice gloss',
    swatchColor: '#7A3729',
    image: '/src/assets/images/shade_auburn_1798524096688.jpg',
  },
];

export const STYLISTS: Stylist[] = [
  {
    id: 'priya-nair',
    name: 'Priya Nair',
    role: 'Senior Hair & Colour Director',
    shortRole: 'Senior Hair Director',
    specialty: 'Precision layering, dimensional balayage, and glossy colour corrections.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrBv7GyYQ-4j55nLtrClT6GgJhLh-MuzYGQTVAP5wlUdBVEhR7W9rURwnvB6otz6LgVCJnr2RXwU5JAQJGSepCMFxdJqwo5-Ya3nL0aEhI65Hd0vtXK0LTQVvAbLh5eAMaNR-hPyK5aDdcIBCIAxo6UAWYp4H_q0SmWk6IMZr1gM6GA5ZF2K_hb6KS8AO-tx5g4ZxUGCTSU8cT4f1M2h-7t0W9_2Y8XarLoo8CbZJXffDiprXw',
    imageAlt: 'Priya Nair — Senior Hair & Colour Director',
  },
  {
    id: 'rohan-shetty',
    name: 'Rohan Shetty',
    role: 'Master Barber & Texture Specialist',
    shortRole: 'Master Barber',
    specialty: 'Tailored fades, classic scissor cuts, scalp rituals, and hot-towel beard craft.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDVTqHib2Cz3p4wb6b-h3P5ZedIXBuZ9hiqQ2njwzASoo0tsuv_5aoFaka0qGQEKVtd3Mn2MMJeVoQVOj0ygyYdAqoXScbrnY3X6VdrboNKlFTkUn8KqLwKlz9LP3QTfJ4yCgKo1VqGwB_ZMrchZlnI2Mi6Yig542IMtjJzaim9sKHprqG-MTH6E9QyTwHk-vryLlZmlU86vtuBRZywklkv2JYZ7j572A2NbJXvonGK1wcIlA',
    imageAlt: 'Rohan Shetty — Master Barber & Texture Specialist',
  },
  {
    id: 'ananya-rao',
    name: 'Ananya Rao',
    role: 'Bridal Makeup & Skin Rituals',
    shortRole: 'Bridal & Skin',
    specialty: 'HD bridal artistry, reception styling, and luminous botanical skin therapies.',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDVxkiGc4sgV2wEC9-3x6fhwH8KGbg4sPyiZotCxqV3QsXQAT7FRpIgFXNd1amAO3BUH6ooa0uJJ7ZeG1_rvEmHH8WehhQoPltWMp3EHDmZrmZaDndcvtfuqWskbdl8HKkq7YiJRUIuJ2AUVFk-IfL0FdPqmmH8wuIONBixMU4mBocVgNQXmROcmw3w3pipotLQrmM52HxtieGkmN6Jl_Z58up5RN2JVYzTqPw6m9Pf1CAdSQ',
    imageAlt: 'Ananya Rao — Bridal Makeup & Skin Rituals',
  },
];

export const TIME_SLOTS = [
  '10:30 AM',
  '12:00 PM',
  '2:30 PM',
  '4:30 PM',
  '6:30 PM',
];

export const LAUNCH_OFFER = {
  kicker: 'Limited Launch Offer',
  title: '20% Off First Visit Rituals',
  code: 'KURLZ20',
  subtitle: 'Valid across cuts, colour, facials & grooming · Vijayanagar, Mysuru',
};
