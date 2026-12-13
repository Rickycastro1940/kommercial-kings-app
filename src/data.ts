export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  tag: string;
  description: string;
}

export interface AudioDemoItem {
  id: string;
  title: string;
  badge: string;
  duration: string;
  description: string;
  source: number;
}

export interface VideoPromoItem {
  id: string;
  title: string;
  duration: string;
  sourceLabel: string;
  url: string;
  thumbnail: string;
  featured?: boolean;
}

export const CONTACT = {
  email: "kommercialkings1@gmail.com",
  whatsappNumber: "19549313745",
  phonePrimary: "954-931-3745",
  phoneSecondary: "954-931-3923",
  website: "https://kommercialkingsmedia.com",
  instagram: "https://www.instagram.com/kommercialkings/",
  youtube: "https://www.youtube.com/@kommercialkings",
  facebook: "https://www.facebook.com/KommercialKings/",
  threads: "https://www.threads.com/@kommercialkings",
  tiktok: "https://www.tiktok.com/@kommercialkings"
} as const;

export const SOCIALS = [
  { label: "Instagram", url: CONTACT.instagram },
  { label: "YouTube", url: CONTACT.youtube },
  { label: "Facebook", url: CONTACT.facebook },
  { label: "Threads", url: CONTACT.threads },
  { label: "TikTok", url: CONTACT.tiktok }
] as const;

export const STATS = [
  { value: "Since 1996", label: "Radio reads, jingles, and broadcast spots" },
  { value: "Miami", label: "The booth. South Florida air and the street." },
  { value: "New York", label: "Live promos and retail radio, NY to Philly" },
  { value: "Worldwide", label: "Concerts, clubs, and boards past one city" }
] as const;

export const AFFILIATES = [
  {
    id: "roadblock",
    name: "Roadblock Radio",
    url: "https://roadblockradio.com",
    image: require("../assets/images/affiliates/roadblock.png")
  },
  {
    id: "iheart",
    name: "iHeartMedia",
    url: "https://www.iheartmedia.com",
    image: require("../assets/images/affiliates/iheart.png")
  },
  {
    id: "cmg",
    name: "CMG",
    url: "https://www.cmg.com",
    image: require("../assets/images/affiliates/cmg.png")
  },
  {
    id: "irie",
    name: "Irie Jam Radio",
    url: "https://www.iriejamradio.com",
    image: require("../assets/images/affiliates/irie.png")
  },
  {
    id: "outfront",
    name: "OUTFRONT",
    url: "https://www.outfront.com",
    image: require("../assets/images/affiliates/outfront.png")
  }
] as const;

export const OUTDOOR = {
  title: "Outdoor Advertising",
  kicker: "Any city",
  lede: "A board has to land like a radio hook: seven words or less, one picture, one call. Through OUTFRONT, that board can go up in Miami, New York, or whatever city you name.",
  note: "A usual run is four weeks. A digital board can be shorter, and the line can change without a new print.",
  formats: [
    { name: "Highway bulletin", detail: "The big board at road speed" },
    { name: "Digital board", detail: "LED, day or night. Swap the line." },
    { name: "Poster", detail: "Closer to the street and the commute" },
    { name: "Wallscape", detail: "A wall the city already looks at" },
    { name: "Transit", detail: "Bus, rail, and the station" },
    { name: "Street level", detail: "Shelters, panels, and kiosks" }
  ],
  cities: ["Miami", "New York", "Los Angeles", "Chicago", "Atlanta", "Dallas", "Houston", "Philadelphia"]
} as const;

export const LOOP = {
  name: "South Florida Loop",
  url: "https://south-florida-loop.vercel.app",
  tagline: "Discover Local. Experience Miami. Support Broward."
} as const;

export const PACKAGE = {
  title: "Audio/Video Advertising Package",
  price: "$250",
  // Charged amount is fixed in api/checkout.js. Other services have no price and stay quotes.
  checkoutId: "audio-video-package",
  kicker: "Available now",
  audience: "For TV, radio, and social media advertising.",
  tiers: [
    { length: "30 sec", detail: "Audio and video" },
    { length: "60 sec", detail: "Audio and video" }
  ]
} as const;

export const SERVICES: ServiceItem[] = [
  {
    id: "voiceover",
    number: "01",
    title: "Voiceover Production",
    tag: "Radio · Event Hype · Spots",
    description: "Announcer reads, custom jingles, and 30- and 60-second radio spots. The reel includes Juicy Patties, the Barrett Group, and Mobil 1 Lube Express."
  },
  {
    id: "video",
    number: "02",
    title: "Video Production",
    tag: "Promos · Reels · Broadcast",
    description: "Broadcast and phone cuts of the same shows: Chronixx live in New York, Luciano, Beres Hammond and Kes, Mobil 1 on camera."
  },
  {
    id: "social",
    number: "03",
    title: "Social Media Advertising",
    tag: "IG · TikTok · Meta · YouTube",
    description: "Short cuts of the radio spot and the live promo, posted where the ticket buyers already are: Instagram, TikTok, YouTube, Facebook."
  },
  {
    id: "billboard",
    number: "04",
    title: "Billboard Advertising",
    tag: "OOH · Digital Boards",
    description: "Outdoor boards built like a radio hook: one line, one picture, readable at highway speed in Miami, New York, and on the road between them."
  },
  {
    id: "digital",
    number: "05",
    title: "Digital Marketing",
    tag: "Targeted Reach · Growth",
    description: "The spot does not stop at the station. The same commercial is aimed at the people who buy the ticket, book the tour, or pull into the bay."
  },
  {
    id: "brand-ai",
    number: "06",
    title: "Brand Development & AI Content",
    tag: "Identity · AI Creative",
    description: "The name, the jingle, and the picture that has to land in three seconds — then a host who can say the line on camera."
  }
];

export const AUDIO_DEMOS: AudioDemoItem[] = [
  {
    id: "juicy-patties",
    title: "Juicy Patties — NY & Philly Spot",
    badge: "Commercial · Radio Spot",
    duration: "0:32",
    description: "Full-production 30-second retail radio commercial featuring custom Caribbean jingle, punchy announcer read, and game-day combo call-to-action.",
    source: require("../assets/audio/juicy-patties-30sec.mp3")
  },
  {
    id: "caribbean-fest",
    title: "Caribbean Fest — Empire Lounge",
    badge: "Event Hype · Nightlife",
    duration: "1:03",
    description: "High-energy 60-second club and festival promo blending reggae, kompa, soca, dancehall, and afrobeat beds for West Palm Beach.",
    source: require("../assets/audio/caribbean-fest-60sec.mp3")
  },
  {
    id: "barrett-group",
    title: "The Barrett Group — eXp Realty",
    badge: "Real Estate · Radio Spot",
    duration: "1:00",
    description: "Polished 60-second South Florida real estate commercial promoting new-construction homes, builder incentives, and bus tours.",
    source: require("../assets/audio/barrett-group-realty-60sec.mp3")
  },
  {
    id: "mobil-1",
    title: "Mobil 1 Lube Express — Lauderhill",
    badge: "Automotive · Radio Spot",
    duration: "1:00",
    description: "Full-production 60-second commercial with custom jingle and sound design highlighting 10-minute drive-in oil changes and fleet care.",
    source: require("../assets/audio/mobil-1-lube-express-60sec.mp3")
  }
];

export const VIDEO_PROMOS: VideoPromoItem[] = [
  {
    id: "W_MED8eRKcM",
    title: "Chronixx Live in NYC Promo",
    duration: "0:31",
    sourceLabel: "YouTube Shorts · Event promo",
    url: "https://www.youtube.com/watch?v=W_MED8eRKcM",
    thumbnail: "https://i.ytimg.com/vi/W_MED8eRKcM/hqdefault.jpg"
  },
  {
    id: "CboGGO5Y9FU",
    title: "Mobil1 Lube Express — Fort Lauderdale, FL",
    duration: "1:01",
    sourceLabel: "YouTube Shorts · Commercial",
    url: "https://www.youtube.com/watch?v=CboGGO5Y9FU",
    thumbnail: "https://i.ytimg.com/vi/CboGGO5Y9FU/hqdefault.jpg"
  },
  {
    id: "AObgUPfd7W8",
    title: "ALL Black Block Party",
    duration: "1:01",
    sourceLabel: "YouTube Shorts · Event promo",
    url: "https://www.youtube.com/watch?v=AObgUPfd7W8",
    thumbnail: "https://i.ytimg.com/vi/AObgUPfd7W8/hqdefault.jpg"
  },
  {
    id: "pV6luD6cV7Y",
    title: "Lace and Feathers Affair — Nashville, TN Promo",
    duration: "1:03",
    sourceLabel: "YouTube Shorts · Event promo",
    url: "https://www.youtube.com/watch?v=pV6luD6cV7Y",
    thumbnail: "https://i.ytimg.com/vi/pV6luD6cV7Y/hqdefault.jpg"
  },
  {
    id: "Eft5axj5jMM",
    title: "Jahnice Black and White Affair 2026 Promo",
    duration: "1:03",
    sourceLabel: "YouTube · Event promo",
    url: "https://www.youtube.com/watch?v=Eft5axj5jMM",
    thumbnail: "https://i.ytimg.com/vi/Eft5axj5jMM/hqdefault.jpg"
  },
  {
    id: "cG1rcfYoD0M",
    title: "Luciano Live in Norfolk VA Promo",
    duration: "1:00",
    sourceLabel: "YouTube · Event promo",
    url: "https://www.youtube.com/watch?v=cG1rcfYoD0M",
    thumbnail: "https://i.ytimg.com/vi/cG1rcfYoD0M/hqdefault.jpg"
  },
  {
    id: "hd-KDK4cyKE",
    title: "64th West Indian Celebration in Hartford, CT",
    duration: "1:05",
    sourceLabel: "YouTube · Event promo",
    url: "https://www.youtube.com/watch?v=hd-KDK4cyKE",
    thumbnail: "https://i.ytimg.com/vi/hd-KDK4cyKE/hqdefault.jpg"
  },
  {
    id: "Q9N4o34fluE",
    title: "Love and Reggae ATL 2026 with Beres Hammond and Kes The Band",
    duration: "1:00",
    sourceLabel: "YouTube · Event promo",
    url: "https://www.youtube.com/watch?v=Q9N4o34fluE",
    thumbnail: "https://i.ytimg.com/vi/Q9N4o34fluE/hqdefault.jpg",
    featured: true
  }
];
