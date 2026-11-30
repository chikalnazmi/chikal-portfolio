import type {
  CredentialHighlight,
  EditorialTransitionContent,
  FooterContent,
  HobbiesContent,
  PrologueContent,
} from '@/lib/portfolio-store';

export const DEFAULT_PROLOGUE_CONTENT: Required<
  Pick<
    PrologueContent,
    | 'preloaderLabel'
    | 'headlineFirst'
    | 'headlineSecond'
    | 'roleLine'
    | 'introText'
    | 'portfolioPdfUrl'
    | 'cvPdfUrl'
    | 'tableBgImg'
    | 'portraitImg'
    | 'tablePrints'
    | 'propsOrnaments'
    | 'aboutBadge'
    | 'aboutHeading'
    | 'aboutParagraphs'
  >
> = {
  preloaderLabel: 'Chikal Nazmi · Roll 01',
  headlineFirst: 'Chikal Nazmi',
  headlineSecond: 'Mahira',
  roleLine: 'Business & Data Analyst · Software Engineer · Creative Content Creator',
  introText: {
    id: 'Lulusan D4 Sistem Informasi Bisnis Polinema yang memadukan analisis bisnis & data, rekayasa perangkat lunak, serta produksi konten kreatif.',
    en: 'Business Information Systems graduate from Polinema combining business & data analysis, software engineering, and creative content production.',
  },
  portfolioPdfUrl: '/chikal-nazmi-portfolio.pdf',
  cvPdfUrl: '/chikal-nazmi-cv.pdf',
  tableBgImg: '/table.webp',
  portraitImg: '/portrait-bg.jpg',
  tablePrints: [
    { src: '/1.webp', alt: 'Polaroid 1', x: 11, y: 18, w: 7.4, r: 14, d: 0.55 },
    { src: '/2.webp', alt: 'Polaroid 2', x: 25, y: 11, w: 7.4, r: -4, d: 0.35 },
    { src: '/3.webp', alt: 'Polaroid 3', x: 38, y: 17, w: 7.4, r: 12, d: 0.5 },
    { src: '/4.webp', alt: 'Polaroid 4', x: 53, y: 12, w: 7.4, r: -9, d: 0.4 },
    { src: '/5.webp', alt: 'Polaroid 5', x: 12, y: 42, w: 7.4, r: 7, d: 0.78 },
    { src: '/6.webp', alt: 'Polaroid 6', x: 27, y: 35, w: 7.4, r: -12, d: 0.65 },
    { src: '/7.webp', alt: 'Polaroid 7', x: 81, y: 17, w: 7.4, r: 10, d: 0.5 },
    { src: '/8.webp', alt: 'Polaroid 8', x: 91, y: 32, w: 7.4, r: 6, d: 0.6 },
    { src: '/9.webp', alt: 'Polaroid 9', x: 77, y: 40, w: 7.4, r: -8, d: 0.58 },
    { src: '/10.webp', alt: 'Polaroid 10', x: 62, y: 37, w: 7.4, r: -7, d: 0.68 },
    { src: '/11.webp', alt: 'Polaroid 11', x: 75, y: 56, w: 7.4, r: -14, d: 0.82 },
    { src: '/12.webp', alt: 'Polaroid 12', x: 19, y: 58, w: 7.4, r: -6, d: 0.72 },
    { src: '/13.webp', alt: 'Polaroid 13', x: 35, y: 54, w: 7.4, r: 9, d: 0.62 },
    { src: '/14.webp', alt: 'Polaroid 14', x: 51, y: 57, w: 7.4, r: -10, d: 0.74 },
    { src: '/15.webp', alt: 'Polaroid 15', x: 44, y: 73, w: 7.4, r: 6, d: 0.8 },
  ],
  propsOrnaments: [
    { src: '/floral_bouquet.webp', alt: 'Floral Bouquet', x: 67, y: 17, w: 14, r: -4, d: 0.5 },
    { src: '/floral_rose_branch.webp', alt: 'Rose Branch', x: 20, y: 24, w: 9.5, r: -16, d: 0.6 },
    { src: '/floral_vine.webp', alt: 'Floral Vine', x: 87, y: 52, w: 9.0, r: 14, d: 0.7 },
    { src: '/floral_butterflies.webp', alt: 'Butterflies', x: 61, y: 24, w: 5.5, r: 8, d: 0.65 },
  ],
  aboutBadge: 'A LITTLE INTRODUCTION',
  aboutHeading: 'Chikal Nazmi Mahira',
  aboutParagraphs: [
    {
      id: 'Saya lulusan D4 Sistem Informasi Bisnis Politeknik Negeri Malang dengan minat pada analisis bisnis, data, teknologi, kreativitas, dan komunikasi.',
      en: 'I am a Business Information Systems graduate from Politeknik Negeri Malang with interests spanning business analysis, data, technology, creativity, and communication.',
    },
    {
      id: 'Melalui pengalaman magang rekayasa sistem, kepemimpinan kemitraan, dan membangun brand sendiri, saya senang mempelajari hal baru dan menghubungkan logika sistem dengan komunikasi yang efektif.',
      en: 'Through software engineering, partnership leadership, and building an independent brand, I enjoy learning across disciplines and connecting structured systems with clear communication.',
    },
  ],
};

export const DEFAULT_CREDENTIALS_CONTENT: Required<CredentialHighlight> = {
  toeicTitle: 'TOEIC 775',
  toeicSubtitle: 'Official TOEIC Certification',
  toeicImg: '/images/optimized/cert-toeic.webp',
  toeicMedia: { url: '/images/optimized/cert-toeic.webp', alt: 'Sertifikat TOEIC 775', fit: 'contain', focalX: 50, focalY: 50, zoom: 1 },
  bnspTitle: 'BNSP',
  bnspSubtitleId: 'Sertifikasi Kompetensi BNSP',
  bnspSubtitleEn: 'BNSP Competency Certification',
  bnspImages: ['/images/optimized/cert-bnsp-front.webp', '/images/optimized/cert-bnsp-back.webp'],
  bnspMedia: [
    { url: '/images/optimized/cert-bnsp-front.webp', alt: 'Sertifikat BNSP Depan', fit: 'contain', focalX: 50, focalY: 50, zoom: 1 },
    { url: '/images/optimized/cert-bnsp-back.webp', alt: 'Sertifikat BNSP Belakang', fit: 'contain', focalX: 50, focalY: 50, zoom: 1 },
  ],
  otherCertsKicker: 'RevoU & MySkill',
};

export const DEFAULT_TRANSITION_CONTENT: Required<EditorialTransitionContent> = {
  kicker: 'CHAPTER 02 — WHERE CURIOSITY TOOK ME',
  title: {
    id: 'Dari Diri Menuju Perjalanan',
    en: 'From Me to My Journey',
  },
  photos: [
    { src: '/images/optimized/work-digivla-main.webp', alt: 'Software engineering & systems documentation' },
    { src: '/images/optimized/work-manikarumi-main.webp', alt: 'Event partnerships & leadership' },
    { src: '/images/optimized/proj-sales-main.webp', alt: 'Business data & analytics modeling' },
    { src: '/images/optimized/work-yarnup-1.webp', alt: 'Handmade brand & creative direction' },
  ],
};

export const DEFAULT_HOBBIES_CONTENT: Required<HobbiesContent> = {
  kicker: 'BEYOND THE WORK',
  subtitle: 'A constellation of my interests, skills, and everything in between.',
  intro: {
    id: 'Kemampuan dan ketertarikan saya tidak hanya terbentuk dari pekerjaan formal, tetapi juga dari hal-hal yang saya eksplorasi, pelajari, dan kerjakan di luar pekerjaan. Arahkan kursor atau ketuk salah satu bintang untuk melihat hubungan di antaranya.',
    en: 'My strengths and interests are shaped not only by formal work, but also by what I explore, learn, and create beyond it. Hover or tap any star to see how they connect.',
  },
  items: [
    {
      id: 'hobby-crochet',
      image: '/images/optimized/work-yarnup-1.webp',
      title: { id: 'Rajutan & YarnUp!', en: 'Crochet & YarnUp!' },
      category: 'Creative & Handcrafting',
      desc: { id: 'Merancang aksesoris rajut handmade dan membangun brand kreatif YarnUp!.', en: 'Crafting handmade crochet accessories and building the YarnUp! creative brand.' },
      tags: ['creative', 'handcrafting', 'hobbies', 'branding'],
    },
    {
      id: 'hobby-catalog',
      image: '/images/optimized/work-manikarumi-1.webp',
      title: { id: 'Fotografi Katalog & Konten', en: 'Catalog & Content Creation' },
      category: 'Content Creation',
      desc: { id: 'Memproduksi foto katalog, video pendek, dan visual storytelling kreatif.', en: 'Producing catalog photography, short-form videos, and visual storytelling.' },
      tags: ['content', 'visual-storytelling', 'creative', 'branding'],
    },
    {
      id: 'hobby-writing',
      image: '/images/optimized/personal-garden.webp',
      title: { id: 'Menulis di Medium & Substack', en: 'Writing · Medium & Substack' },
      category: 'Writing & Storytelling',
      desc: { id: 'Menulis esai reflektif, catatan perjalanan ide, dan storytelling personal.', en: 'Writing reflective essays, personal notes, and creative storytelling.' },
      tags: ['writing', 'storytelling', 'creative', 'hobbies'],
    },
    {
      id: 'hobby-youtube',
      image: '/images/optimized/grad-bouquet.webp',
      title: { id: 'YouTube & Lifestyle Vlogging', en: 'YouTube & Lifestyle Vlogging' },
      category: 'Content Creation',
      desc: { id: 'Mendokumentasikan keseharian dan eksplorasi visual dalam format vlog.', en: 'Documenting daily stories and visual explorations through video vlogs.' },
      tags: ['content', 'visual-storytelling', 'storytelling', 'hobbies'],
    },
    {
      id: 'hobby-travel',
      image: '/images/optimized/personal-blazer.webp',
      title: { id: 'Solo Traveling & Hiking', en: 'Solo Traveling & Hiking' },
      category: 'Travel & Exploration',
      desc: { id: 'Menjelajahi alam, hiking, dan mengunjungi tempat-tempat baru.', en: 'Exploring nature trails, hiking, and discovering new places.' },
      tags: ['travel', 'exploration', 'hobbies', 'visual-storytelling'],
    },
    {
      id: 'hobby-speaking',
      image: '/images/optimized/org-hmti-podium2.webp',
      title: { id: 'Public Speaking & Presentasi', en: 'Public Speaking & Presentation' },
      category: 'Communication',
      desc: { id: 'Menyampaikan ide bisnis dan presentasi strategis secara persuasif.', en: 'Delivering persuasive business pitches and strategic presentations.' },
      tags: ['communication', 'presentation', 'storytelling', 'skills'],
    },
    {
      id: 'hobby-teaching',
      image: '/images/optimized/org-mengajar-mcc.webp',
      title: { id: 'Teaching & Mentoring', en: 'Teaching & Mentoring' },
      category: 'Teaching & Mentoring',
      desc: { id: 'Berbagi pengetahuan dan memfasilitasi sesi belajar bersama komunitas.', en: 'Facilitating knowledge sharing and mentoring sessions with student communities.' },
      tags: ['teaching', 'mentoring', 'communication', 'community'],
    },
    {
      id: 'hobby-leadership',
      image: '/images/optimized/org-hmti-team.webp',
      title: { id: 'Kepemimpinan Organisasi (HMTI)', en: 'Organizational Leadership (HMTI)' },
      category: 'Leadership & Management',
      desc: { id: 'Koordinasi lintas divisi dan tata kelola program kerja di HMTI Polinema.', en: 'Cross-division coordination and student governance at HMTI Polinema.' },
      tags: ['leadership', 'management', 'collaboration', 'community'],
    },
    {
      id: 'hobby-events',
      image: '/images/optimized/work-manikarumi-main.webp',
      title: { id: 'Event & Partnership Management', en: 'Event & Partnership Management' },
      category: 'Leadership & Management',
      desc: { id: 'Membangun kemitraan dengan 20+ event organizer dan operasional stan.', en: 'Building 20+ event organizer partnerships and managing booth operations.' },
      tags: ['management', 'leadership', 'communication', 'collaboration'],
    },
    {
      id: 'hobby-analysis',
      image: '/images/optimized/proj-sales-main.webp',
      title: { id: 'Analisis Bisnis & Data', en: 'Business & Data Analysis' },
      category: 'Business & Digital',
      desc: { id: 'Pemodelan proses bisnis, analisis data, dan rekayasa sistem internal.', en: 'Business process modeling, data analysis, and internal system engineering.' },
      tags: ['business', 'data', 'technology', 'skills'],
    },
    {
      id: 'hobby-social',
      image: '/images/optimized/proj-yarnup-main.webp',
      title: { id: 'Social Media & Content Planning', en: 'Social Media & Content Planning' },
      category: 'Business & Digital',
      desc: { id: 'Perencanaan konten, kampanye digital, dan pengelolaan media sosial.', en: 'Content planning, digital campaigns, and creative social media management.' },
      tags: ['content', 'business', 'communication', 'branding'],
    },
  ],
};

export const DEFAULT_FOOTER_CONTENT: Required<
  Pick<
    FooterContent,
    | 'tunnelTitle'
    | 'tunnelSubtitle'
    | 'connectKicker'
    | 'connectDesc'
    | 'whatsappPrefill'
    | 'substackUrl'
    | 'signOff'
    | 'copyrightName'
    | 'portraitImages'
    | 'extraGalleryImages'
  >
> = {
  tunnelTitle: { id: 'Kisah yang Terus Berlanjut', en: 'The Story Continues' },
  tunnelSubtitle: 'Every story has a beginning, but this one is still unfolding.',
  connectKicker: 'CONNECT WITH ME',
  connectDesc: {
    id: 'Punya ide proyek, ingin berkolaborasi, atau sekadar menyapa? Saya selalu terbuka untuk berdiskusi.',
    en: "Have a project in mind, want to collaborate, or simply say hello? I'd love to hear from you.",
  },
  whatsappPrefill: 'Hi Chikal! I found your portfolio and would love to connect with you.',
  substackUrl: 'https://substack.com/@chikalnazmi',
  signOff: 'Thanks for making it all the way here. Hope our paths cross soon!',
  copyrightName: 'Chikal Nazmi Mahira',
  portraitImages: [
    '/images/optimized/portrait-formal.webp',
    '/images/optimized/grad-stairs.webp',
    '/images/optimized/grad-bouquet.webp',
    '/images/optimized/hero-almamater.webp',
    '/images/optimized/personal-blazer.webp',
  ],
  extraGalleryImages: [
    '/images/optimized/work-manikarumi-1.webp',
    '/images/optimized/work-yarnup-1.webp',
    '/images/optimized/work-digivla-1.webp',
    '/images/optimized/work-duasisi-1.webp',
    '/images/optimized/proj-jti-3.webp',
    '/images/optimized/proj-surveyku-3.webp',
    '/images/optimized/org-hmti-podium2.webp',
    '/images/optimized/org-mengajar-class.webp',
  ],
};
