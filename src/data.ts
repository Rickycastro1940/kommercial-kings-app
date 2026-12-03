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
  website: "https://kommercial-kings-site.vercel.app/",
  viceCityUrl: "https://vicecityconnect.floot.app",
  instagram: "https://www.instagram.com/kommercialkings/",
  youtube: "https://www.youtube.com/@kommercialkings",
  facebook: "https://www.facebook.com/KommercialKings",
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
  { value: "Since 1996", label: "30 years of voice & media craft" },
  { value: "Multi-Channel", label: "Radio, TV, social & billboards" },
  { value: "Nationwide", label: "South Florida roots, US reach" },
  { value: "AI-Forward", label: "Modern visual production" }
] as const;

export const SERVICES: ServiceItem[] = [
  {
    id: "voiceover",
    number: "01",
    title: "Voiceover Production",
    tag: "Radio · Event Hype · Spots",
    description: "Give your message a voice that sounds as memorable as your brand—built for radio spots, concert hype, and commercials."
  },
  {
    id: "video",
    number: "02",
    title: "Video Production",
    tag: "Promos · Reels · Broadcast",
    description: "Bring your brand, product, or event to life with compelling video cut for broadcast, YouTube, and vertical feeds."
  },
  {
    id: "social",
    number: "03",
    title: "Social Media Advertising",
    tag: "IG · TikTok · Meta · YouTube",
    description: "Turn the scroll into a moment of discovery with thumb-stopping, social-first ad campaigns that drive ticket sales and leads."
  },
  {
    id: "billboard",
    number: "04",
    title: "Billboard Advertising",
    tag: "OOH · Digital Boards",
    description: "Take your message out into the world with bold outdoor creative designed to read at highway speed."
  },
  {
    id: "digital",
    number: "05",
    title: "Digital Marketing",
    tag: "Targeted Reach · Growth",
    description: "Connect your creative to targeted digital campaigns that reach the right audience and keep your brand top of mind."
  },
  {
    id: "brand-ai",
    number: "06",
    title: "Brand Development & AI Content",
    tag: "Identity · AI Creative",
    description: "Build a sharper identity and unlock AI-forward visuals, concept art, and next-gen commercial content for your brand."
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
