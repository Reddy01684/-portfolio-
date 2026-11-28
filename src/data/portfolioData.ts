import type {
  ArsenalTool,
  ProjectCategory,
  ProjectItem,
  ServiceItem,
  SkillItem,
  StatItem,
} from '../types/portfolio';

export const ASSETS = {
  heroPortrait: '/assets/aistudio/port_9e4c42b3.jpeg',
  bwPortrait: '/assets/aistudio/Gemini_Generated_Image_mavuydmavuydmavu_681f33c2.png',
  bloodGunsVideo: '/assets/aistudio/Dhanu_video_2fbbc63d.mp4',
  spiritPoster: '/assets/aistudio/SPIRIT__3_rv_5b0176af.png',
  ogReunionPoster: '/assets/aistudio/KH_RL_REUNION__4__f70335df.png',
  dcPoster: '/assets/aistudio/DC_08ce7a2a.png',
  irumudiPoster: '/assets/aistudio/DHANUSH_BiRUMUDI_f291c010.png',
  thaalamTripPoster: '/assets/aistudio/thaalam_trip_ec0d62d3.png',
} as const;

export const CONTACT_INFO = {
  email: 'dhaunshreddyr24@gmail.com',
  whatsappNumber: '919113541433',
  whatsappDisplay: '+91 91135 41433',
} as const;

export const NAV_LINKS = [
  { label: 'Projects', href: '#projects' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Skills', href: '#skills' },
  { label: 'Arsenal', href: '#arsenal' },
  { label: 'Contact', href: '#contact' },
] as const;

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  'All Works',
  'Video Editing',
  'Poster Design',
  'Photography',
];

export const HERO_QUICK_FILTERS = [
  {
    id: 'qf-video',
    category: 'Video Editing' as const,
    label: 'Video Editing',
    caption: 'Action Teasers & Reels',
    mediaType: 'video' as const,
    src: ASSETS.bloodGunsVideo,
  },
  {
    id: 'qf-poster',
    category: 'Poster Design' as const,
    label: 'Poster Design',
    caption: 'Theatrical Key Art',
    mediaType: 'image' as const,
    src: ASSETS.spiritPoster,
  },
  {
    id: 'qf-photo',
    category: 'Photography' as const,
    label: 'Photography',
    caption: 'Monochrome & Editorial',
    mediaType: 'image' as const,
    src: ASSETS.bwPortrait,
    grayscale: true,
  },
];

export const STATS_DATA: StatItem[] = [
  { id: 'projects', value: 120, suffix: '+', label: 'Projects Completed' },
  { id: 'satisfaction', value: 98, suffix: '%', label: 'Client Satisfaction' },
  { id: 'brands', value: 50, suffix: '+', label: 'Brands & Creators' },
];

export const PRELOADED_PROJECTS: ProjectItem[] = [
  {
    id: 'the-blood-x-the-guns',
    title: "The Blood X The Gun's",
    category: 'Video Editing',
    mediaType: 'video',
    src: ASSETS.bloodGunsVideo,
    subtitle: 'Action Concept Teaser • Motion Titles & SFX',
    description:
      '34-second high-octane action concept teaser featuring tactical HUD overlays, rapid match-cuts, halftone black-and-white character title cards in crimson brush script, and a blood-splatter title reveal.',
    featured: true,
  },
  {
    id: 'spirit-one-bad-habit',
    title: 'Spirit — One Bad Habit',
    category: 'Poster Design',
    mediaType: 'image',
    src: ASSETS.spiritPoster,
    subtitle: 'Theatrical Concept Poster',
    description:
      'Stark black-and-crimson masked typography poster integrating character portraiture directly into distressed bold letterforms and hand-lettered script overlay.',
  },
  {
    id: 'the-og-reunion',
    title: 'The OG Reunion (RK × KH)',
    category: 'Poster Design',
    mediaType: 'image',
    src: ASSETS.ogReunionPoster,
    subtitle: 'Concept Film Key Art',
    description:
      'Inverted dual-portrait composition split by a torn-paper divider, pairing textured teal halftone grading with red-tinted sunglasses and bold vintage typography.',
  },
  {
    id: 'dc-ava-peru-chandhra-da',
    title: 'DC — Ava Peru Chandhra Da',
    category: 'Poster Design',
    mediaType: 'image',
    src: ASSETS.dcPoster,
    subtitle: 'Theatrical Concept Poster',
    description:
      'Gritty print-textured movie key art combining layered foreground depth, distressed red brush title styling, and crimson paint splatter accents.',
  },
  {
    id: 'irumudi',
    title: 'Irumudi (ఇరుముడి)',
    category: 'Poster Design',
    mediaType: 'image',
    src: ASSETS.irumudiPoster,
    subtitle: 'Atmospheric Film Poster',
    description:
      'Emotional scale-contrast film poster blending misty rain textures, warm golden-teal sculptural lighting, and clean Telugu title lockup.',
  },
  {
    id: 'thaalam-trip',
    title: 'Thaalam Trip',
    category: 'Poster Design',
    mediaType: 'image',
    src: ASSETS.thaalamTripPoster,
    subtitle: 'Psychedelic Graphic Poster',
    description:
      'Experimental music/visual poster fusing classical dance imagery, kinetic motion blur, glowing eyes, and retro rainbow ribbon trails against towering condensed typography.',
  },
];

export const ABOUT_HIGHLIGHTS: string[] = [
  'Cinematic Video Editing',
  'Film & Concept Posters',
  'Portrait & Event Photography',
  'Color Grading & Compositing',
];

export const SERVICES_DATA: ServiceItem[] = [
  {
    id: 'video-editing',
    number: '01',
    title: 'Teaser, Promo & Reel Video Editing',
    summary: 'High-energy cuts, custom title cards, SFX & kinetic pacing',
    details:
      'Beat-synced cuts, stylized halftone/kinetic typography, color grading, and crisp sound design.',
    deliverables: [
      '4K Master Export & Social Ratios',
      'Custom Motion Title Cards',
      'Layered SFX & Beat-Sync Mix',
    ],
    badge: 'Custom Quote',
  },
  {
    id: 'poster-design',
    number: '02',
    title: 'Film, Event & Key-Art Poster Design',
    summary: 'Theatrical film posters, concept key art, music & campaign visuals',
    details:
      'Advanced photo manipulation, custom title typography, lighting integration, and print + social-ready files.',
    deliverables: [
      'Theatrical Print-Ready CMYK & RGB',
      'Custom Display Title Lockup',
      'Layered Source & Social Crops',
    ],
    badge: 'Custom Quote',
  },
  {
    id: 'photography',
    number: '03',
    title: 'Photography (Portraits, Events & Brands)',
    summary: 'Editorial shoots, live events, and studio-grade retouching',
    details:
      'Full-resolution color-graded gallery with editorial retouching delivered ready for print & web.',
    deliverables: [
      'High-Resolution Curated Gallery',
      'Editorial Skin & Color Retouching',
      'Print & Web Optimized Exports',
    ],
    badge: 'Custom Quote',
  },
];

export const SKILLS_DATA: SkillItem[] = [
  { id: 'skill-editing', name: 'Cinematic Video Editing & Pacing', percentage: 95 },
  { id: 'skill-posters', name: 'Film Poster Key-Art & Typography', percentage: 96 },
  { id: 'skill-compositing', name: 'Photo Manipulation & Compositing', percentage: 94 },
  { id: 'skill-photo', name: 'Portrait & Editorial Photography', percentage: 92 },
  { id: 'skill-vfx', name: 'Motion Graphics & Visual Effects', percentage: 90 },
  { id: 'skill-ui', name: 'UI Design & Creative Web Layouts', percentage: 88 },
];

export const ARSENAL_TOOLS: ArsenalTool[] = [
  {
    id: 'premiere-pro',
    monogram: 'Pr',
    name: 'Premiere Pro',
    role: 'Non-Linear Editing',
    accent: '#9999ff',
  },
  {
    id: 'after-effects',
    monogram: 'Ae',
    name: 'After Effects',
    role: 'VFX & Motion Titles',
    accent: '#b388ff',
  },
  {
    id: 'photoshop',
    monogram: 'Ps',
    name: 'Photoshop',
    role: 'Key Art & Compositing',
    accent: '#31a8ff',
  },
  {
    id: 'figma',
    monogram: 'Fg',
    name: 'Figma',
    role: 'Layout & UI Craft',
    accent: '#ff7262',
  },
  {
    id: 'vs-code',
    monogram: 'VS',
    name: 'VS Code',
    role: 'Creative Web Code',
    accent: '#38bdf8',
  },
];
