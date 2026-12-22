import type { Feature, Project, Screenshot } from './types'

/*
 * Product overviews only. Checked against the live sites in December 2026.
 * How each product works inside (pipelines, architecture, trade-offs) is kept
 * off the site on purpose: the owner treats it as private.
 */

function shot(base: string, alt: string, caption: string, w = 1600, h = 1000): Screenshot {
  return {
    src: `/work/${base}-960.webp`,
    srcSet: `/work/${base}-960.webp 960w, /work/${base}-1600.webp 1600w`,
    width: w,
    height: h,
    alt,
    caption,
  }
}

function mobileShot(file: string, alt: string, caption: string): Screenshot {
  return {
    src: `/work/${file}`,
    srcSet: `/work/${file} 520w`,
    width: 520,
    height: 1125,
    alt,
    caption,
  }
}

export const chaptertutor: Project = {
  id: 'chaptertutor',
  name: 'ChapterTutor',
  tagline: 'Turn any book into narrated video.',
  category: 'AI learning platform',
  summary:
    'Upload a textbook, novel or comic. ChapterTutor turns every chapter into a narrated video, with a slide deck you can download.',
  liveUrl: 'https://chaptertutor.com',
  liveLabel: 'chaptertutor.com',
  statusLine: 'Live',
  role: 'Solo: product, design, frontend, backend, infrastructure',
  desktop: shot(
    'chaptertutor-desktop-light',
    'ChapterTutor home page: the headline “Turn any book into narrated video.”, a document-type selector and a drop zone for PDF, EPUB, Kindle and comic files.',
    'chaptertutor.com, live.',
  ),
  mobile: mobileShot(
    'chaptertutor-mobile.webp',
    'ChapterTutor on a phone: the same upload flow in a single column.',
    'Mobile upload flow',
  ),
  medium: 'Python, FastAPI, React, Google Cloud. Live.',
  featuresTitle: 'One upload, three kinds of book',
  features: [
    {
      id: 'documents',
      label: 'Documents',
      body: 'Textbooks, manuals and reports become topic-by-topic video lessons.',
    },
    {
      id: 'novels',
      label: 'Novels',
      body: 'Stories retold chapter by chapter, through their characters and scenes.',
    },
    {
      id: 'comics',
      label: 'Comics',
      body: 'Comics brought to life panel by panel, with a voice for each main character.',
    },
  ],
  stack: ['Python', 'FastAPI', 'React', 'Vite', 'OpenAI', 'Google Cloud Run', 'Vercel'],
}

/** In-app Phutri screens (demo account), light and dark, desktop and phone. */
function phutriShots(id: string, alt: string): NonNullable<Feature['shots']> {
  const d = (t: 'light' | 'dark') => ({
    src: `/work/phutri-${id}-${t}-960.webp`,
    srcSet: `/work/phutri-${id}-${t}-960.webp 960w, /work/phutri-${id}-${t}-1600.webp 1600w`,
  })
  return {
    alt,
    desktop: { light: d('light'), dark: d('dark') },
    mobile: { light: `/work/phutri-${id}-light-mobile.webp`, dark: `/work/phutri-${id}-dark-mobile.webp` },
  }
}

export const phutri: Project = {
  id: 'phutri',
  name: 'Phutri',
  tagline: 'Style that knows you, inside out.',
  category: 'AI fashion and wardrobe assistant',
  summary:
    'An AI personal stylist. Ask what to wear, see the outfit before you buy it, and keep your wardrobe in one place.',
  liveUrl: 'https://phutri.com',
  liveLabel: 'phutri.com',
  statusLine: 'Live since Oct 2026',
  role: 'Solo: product, design, frontend, backend, infrastructure',
  desktop: shot(
    'phutri-chat-light',
    'Phutri stylist chat answering “What should I wear to a Diwali dinner?” with a navy kurta from the wardrobe, embroidered juttis and oxidised jhumkas to shop.',
    'phutri.com, live. Shown with a demo account.',
  ),
  mobile: {
    ...mobileShot('phutri-chat-light-mobile.webp', 'Phutri stylist chat on a phone.', 'Mobile, installable as a PWA'),
    srcSet: '/work/phutri-chat-light-mobile.webp 440w',
    width: 440,
    height: 952,
  },
  medium: 'Next.js, FastAPI, PostgreSQL. Live since Oct 2026.',
  featuresTitle: 'Three surfaces, one profile',
  features: [
    {
      id: 'chat',
      label: 'Stylist chat',
      body: 'Outfit advice for the occasion and budget, built around what you already own.',
      shots: phutriShots('chat', 'Phutri stylist chat answering "What should I wear to a Diwali dinner?" with a kurta from the wardrobe plus footwear and jewellery to shop'),
    },
    {
      id: 'visualization',
      label: 'AI Visualization',
      body: 'See glasses, jewellery and clothes on you before you buy.',
      shots: phutriShots('visualization', 'Phutri AI Visualization: live camera or photo upload beside a catalogue filtered by city, store and colour, marked Live AR or AI Try-On'),
    },
    {
      id: 'wardrobe',
      label: 'Your Wardrobe',
      body: 'Add your clothes once, then plan outfits and track what you wear.',
      shots: phutriShots('wardrobe', 'Phutri Your Wardrobe: a closet grid with category, season and colour filters and how often each piece was worn'),
    },
  ],
  stack: ['Next.js', 'React', 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL', 'Gemini', 'Vercel', 'Railway'],
}

export const projects: Project[] = [chaptertutor, phutri]
