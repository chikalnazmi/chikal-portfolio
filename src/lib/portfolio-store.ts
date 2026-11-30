// src/lib/portfolio-store.ts
// Centralized portfolio state store with localStorage persistence and Supabase integration readiness

import type { MediaSlot } from './media-utils';

export interface LocalizedText {
  id: string;
  en: string;
}

export interface SocialLinks {
  email: string;
  whatsapp: string;
  whatsappNumber: string;
  linkedin: string;
  instagram: string;
  tiktok: string;
  youtube: string;
  medium: string;
}

export interface CreatorAccount {
  name: string;
  handle: string;
  tag: string;
  platforms: string;
  stats: string;
  hasCenterStage: boolean;
  centerLink?: string;
  centerImg: string;
  centerTitle: string;
  centerDesc: string;
  leftPhoneImg: string;
  leftPhoneTitle: string;
  leftPhoneTag: string;
  leftPhoneLink?: string;
  rightPhoneImg: string;
  rightPhoneTitle: string;
  rightPhoneTag: string;
  rightPhoneLink?: string;
  link: string;
}

export interface ProjectDoc {
  id: string;
  category: string;
  title: string;
  tag: string;
  period: string;
  badgeColor: string;
  summary: string;
  challenge: string;
  strategy: string;
  results: string[];
  tools?: string[];
  image: string;
  extraImages: string[];
  link?: string;
  linkLabel?: string;
  linkThumbnail?: string;
  newsLink?: string;
  newsLinkLabel?: string;
  newsPublisher?: string;
  newsThumbnail?: string;
  role?: string;
  organization?: string;
  sectionCategory?: string;
  order?: number;
  media?: MediaSlot;
  extraMedia?: MediaSlot[];
}

export interface AwardItem {
  id?: string;
  year: string;
  rank: string;
  rankBadge: string;
  title: string;
  organizer: string;
  scope: string;
  level?: string;
  desc: string;
  certImg: string;
  eventImg: string;
  extraImages?: string[];
  link?: string;
  linkLabel?: string;
  videoLink?: string;
  videoLinkLabel?: string;
  order?: number;
  certMedia?: MediaSlot;
  eventMedia?: MediaSlot;
}

export interface OrganizationItem {
  id: string;
  period: string;
  role: string;
  institution: string;
  tag: string;
  desc: string;
  highlights: string[];
  images: string[];
  link?: string;
  linkLabel?: string;
  order?: number;
  mediaSlots?: MediaSlot[];
}

export interface HeroContent {
  headline: string;
  subheadline: string;
  bio: string;
  avatarImg: string;
  avatarScale?: number;
  avatarOffsetY?: number;
  avatarOffsetX?: number;
  avatarBlendMode?: 'multiply' | 'normal';
  heroFloralStyle?: 'arch' | 'oval-frame' | 'bouquet' | 'butterflies' | 'none';
  heroShowButterflies?: boolean;
  heroFloralOpacity?: number;
  stat1Value: string;
  stat1Label: string;
  stat2Value: string;
  stat2Label: string;
  stat3Value: string;
  stat3Label: string;
  stat4Value: string;
  stat4Label: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  subtitle: string;
  type: 'hard' | 'soft';
  icon: string;
  badgeColor: string;
  skills: string[];
  description: string;
}

export interface AcademicDegree {
  badge: string;
  period: string;
  degree: string;
  institution: string;
  gpaTitle: string;
  gpaValue: string;
  toeicTitle: string;
  toeicScore: string;
  toeicLevel: string;
  description: string;
  images: string[];
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  tag: string;
  badgeColor?: string;
  image: string;
  extraImages?: string[];
  desc: string;
  link?: string;
  linkLabel?: string;
  order?: number;
  media?: MediaSlot;
}

export interface ProloguePolaroid {
  src: string;
  alt?: string;
  x: number;
  y: number;
  w: number;
  r: number;
  d: number;
  media?: MediaSlot;
}

export interface PrologueOrnament {
  src: string;
  alt?: string;
  x: number;
  y: number;
  w: number;
  r: number;
  d: number;
  media?: MediaSlot;
}

export interface PrologueContent {
  preloaderLabel?: string;
  headlineFirst?: string;
  headlineSecond?: string;
  roleLine?: string;
  introText?: LocalizedText;
  portfolioPdfUrl?: string;
  cvPdfUrl?: string;
  tableBgImg?: string;
  tableBgMedia?: MediaSlot;
  portraitImg?: string;
  portraitMedia?: MediaSlot;
  tablePrints?: ProloguePolaroid[];
  propsOrnaments?: PrologueOrnament[];
  aboutBadge?: string;
  aboutHeading?: string;
  aboutParagraphs?: LocalizedText[];
}

export interface CredentialHighlight {
  toeicTitle?: string;
  toeicSubtitle?: string;
  toeicImg?: string;
  toeicMedia?: MediaSlot;
  bnspTitle?: string;
  bnspSubtitleId?: string;
  bnspSubtitleEn?: string;
  bnspImages?: string[];
  bnspMedia?: MediaSlot[];
  otherCertsKicker?: string;
}

export interface EditorialTransitionPhoto {
  src: string;
  alt?: string;
  media?: MediaSlot;
}

export interface EditorialTransitionContent {
  kicker?: string;
  title?: LocalizedText;
  photos?: EditorialTransitionPhoto[];
}

export interface HobbyConstellationItem {
  id: string;
  title: LocalizedText;
  desc: LocalizedText;
  category: string;
  tags: string[];
  image: string;
  media?: MediaSlot;
  order?: number;
}

export interface HobbiesContent {
  kicker?: string;
  subtitle?: string;
  intro?: LocalizedText;
  items?: HobbyConstellationItem[];
}

export interface FooterContent {
  tunnelTitle?: LocalizedText;
  tunnelSubtitle?: string;
  connectKicker?: string;
  connectDesc?: LocalizedText;
  whatsappPrefill?: string;
  substackUrl?: string;
  signOff?: string;
  copyrightName?: string;
  portraitImages?: string[];
  extraGalleryImages?: string[];
  mediaSlots?: Record<string, MediaSlot>;
}

export interface PortfolioData {
  hero: HeroContent;
  prologue?: PrologueContent;
  academic?: AcademicDegree;
  credentials?: CredentialHighlight;
  editorialTransition?: EditorialTransitionContent;
  socials: SocialLinks;
  creatorAccounts: Record<string, CreatorAccount>;
  experiences?: ProjectDoc[];
  projects: ProjectDoc[];
  awards: AwardItem[];
  organizations?: OrganizationItem[];
  skills?: SkillCategory[];
  certifications?: CertificationItem[];
  hobbies?: HobbiesContent;
  footer?: FooterContent;
  mediaFocus?: Record<string, MediaSlot>;
}

export const DEFAULT_PORTFOLIO_DATA: PortfolioData = {
  hero: {
    headline: 'Menghubungkan Strategi Bisnis, Operasional, & Kreativitas Digital.',
    subheadline: 'Open to Work • Management Trainee, BizDev, & Creative Roles',
    bio: 'Halo, saya Chikal Nazmi Mahira. Mahasiswi / Lulusan D4 Sistem Informasi Bisnis Politeknik Negeri Malang yang berfokus pada operasional bisnis, public relations, dan pembuatan konten kreatif.',
    avatarImg: '/chikal_hero_cutout.webp',
    avatarScale: 0.96,
    avatarOffsetY: 8,
    avatarBlendMode: 'normal',
    heroFloralStyle: 'arch',
    heroShowButterflies: true,
    heroFloralOpacity: 1.0,
    stat1Value: '7x',
    stat1Label: 'Penghargaan Lomba',
    stat2Value: '10K+',
    stat2Label: 'Jangkauan Konten',
    stat3Value: '20+',
    stat3Label: 'Mitra Event',
    stat4Value: '775',
    stat4Label: 'Skor Resmi TOEIC',
  },
  socials: {
    email: 'chikalnazmi@gmail.com',
    whatsappNumber: '',
    whatsapp: '',
    linkedin: 'https://linkedin.com/in/chikalnazmi',
    instagram: 'https://instagram.com/chikalnazmi',
    tiktok: 'https://www.tiktok.com/@chikalnazmi',
    youtube: 'https://www.youtube.com/@chikalnazmi',
    medium: 'https://medium.com/@chikalnazmi',
  },
  creatorAccounts: {
    personal: {
      name: 'Personal Account',
      handle: '@chikalnazmi',
      tag: 'Lifestyle, Career & Visual Stories',
      platforms: 'Instagram Reels & TikTok',
      stats: '10K+ Monthly Reach • High Engagement',
      hasCenterStage: true,
      centerLink: 'https://www.youtube.com/@chikalnazmi',
      centerImg: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=900&fit=crop',
      centerTitle: 'Visual Journal & Creative Storytelling',
      centerDesc: 'Mengeksplorasi pembuatan konten video pendek berirama sinematik, lifestyle reels, dan storytelling seputar karir dan pengembangan diri.',
      leftPhoneImg: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=500',
      leftPhoneTitle: 'Reels & Aesthetics',
      leftPhoneTag: 'Instagram',
      leftPhoneLink: 'https://instagram.com/chikalnazmi',
      rightPhoneImg: 'https://images.unsplash.com/photo-1611162616475-46b635cb6868?w=500',
      rightPhoneTitle: 'Short-Form Video',
      rightPhoneTag: 'TikTok',
      rightPhoneLink: 'https://www.tiktok.com/@chikalnazmi',
      link: 'https://instagram.com/chikalnazmi',
    },
    yarnup: {
      name: 'YarnUp! Studio',
      handle: '@yarnup.official',
      tag: 'Handcrafted Accessories & E-Commerce',
      platforms: 'Instagram & TikTok Shop',
      stats: '+2.089% Reach Surge • 20.02% Engagement',
      hasCenterStage: true,
      centerLink: 'https://instagram.com/yarnup.official',
      centerImg: 'https://images.unsplash.com/photo-1605289982774-9a6fef564df8?q=80&w=900&fit=crop',
      centerTitle: 'Handcrafted Accessories Catalog',
      centerDesc: 'Mengarahkan photoshoot katalog produk rajut, video proses manual (behind-the-scenes), dan audio trending untuk mendorong konversi penjualan.',
      leftPhoneImg: 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=500',
      leftPhoneTitle: 'Behind The Craft',
      leftPhoneTag: 'Instagram',
      leftPhoneLink: 'https://instagram.com/yarnup.official',
      rightPhoneImg: 'https://images.unsplash.com/photo-1605289982774-9a6fef564df8?w=500',
      rightPhoneTitle: 'Crochet Patterns',
      rightPhoneTag: 'TikTok',
      rightPhoneLink: 'https://www.tiktok.com/@yarnup.official',
      link: 'https://instagram.com/yarnup.official',
    },
    manikarumi: {
      name: 'Manikarumi Indonesia',
      handle: '@manikarumi.id',
      tag: 'Visual Merchandising & Event PR',
      platforms: 'Instagram & Event Vlogs',
      stats: '20+ Festival Displays • 40% Foot-Traffic Surge',
      hasCenterStage: true,
      centerLink: 'https://instagram.com/manikarumi.id',
      centerImg: 'https://images.unsplash.com/photo-1556761175-5973dc0f32b7?q=80&w=900&fit=crop',
      centerTitle: 'Festival Exhibition & Retail Display',
      centerDesc: 'Menata tata letak booth offline di berbagai festival Malang dan Jakarta, lalu mengabadikannya dalam konten video interaktif untuk media sosial.',
      leftPhoneImg: 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=500',
      leftPhoneTitle: 'Booth Atmosphere',
      leftPhoneTag: 'Instagram',
      leftPhoneLink: 'https://instagram.com/manikarumi.id',
      rightPhoneImg: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=500',
      rightPhoneTitle: 'Festival Highlights',
      rightPhoneTag: 'TikTok',
      rightPhoneLink: 'https://www.tiktok.com/@manikarumi.id',
      link: 'https://instagram.com/manikarumi.id',
    },
    duasisi: {
      name: 'Dua Sisi Laundry',
      handle: '@duasisi.laundry',
      tag: 'Digital Marketing & Business Ops',
      platforms: 'Instagram & Customer Education',
      stats: '35% Efficiency Gain • Zero Garment Loss',
      hasCenterStage: false,
      centerLink: undefined,
      centerImg: '/3.png',
      centerTitle: 'Standardized Laundry Operations',
      centerDesc: 'Memproduksi konten edukasi perawatan pakaian, higienitas proses cuci-setrika uap, dan kampanye promosi digital untuk menjangkau pelanggan lokal.',
      leftPhoneImg: '/4.png',
      leftPhoneTitle: 'Process Transparency',
      leftPhoneTag: 'Instagram',
      leftPhoneLink: 'https://instagram.com/duasisi.laundry',
      rightPhoneImg: 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?w=500',
      rightPhoneTitle: 'Garment Care Tips',
      rightPhoneTag: 'TikTok',
      rightPhoneLink: 'https://www.tiktok.com/@duasisi.laundry',
      link: 'https://instagram.com/duasisi.laundry',
    },
  },
  experiences: [
    {
      id: 'duasisi-ops',
      category: 'BUSINESS OPERATIONS & SOP',
      title: 'Dua Sisi Laundry — Operational Setup & SOP',
      tag: 'Business Operations',
      period: '2024 - Sekarang',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      summary: 'Menginisiasi peluncuran operasional laundry, menyusun Standard Operating Procedure (SOP) pengerjaan cuci-setrika harian, serta mengelola pencatatan kas dan promosi lokal.',
      challenge: 'Standarisasi mutu pengerjaan cuci-setrika dan alur kas harian.',
      strategy: 'Merancang SOP pengerjaan terstruktur dan pencatatan kas transparan.',
      results: [
        'SOP Cuci & Setrika',
        'Pencatatan Kas Harian',
        'Pemasaran Lokal',
      ],
      image: '/images/optimized/work-duasisi-main.webp',
      extraImages: ['/images/optimized/work-duasisi-main.webp', '/images/optimized/work-duasisi-1.webp', '/images/optimized/work-duasisi-2.webp'],
      link: 'https://instagram.com/duasisi.laundry',
      linkLabel: 'Profil Bisnis Dua Sisi ↗',
      newsLink: 'https://radarmalang.jawapos.com',
      newsLinkLabel: 'Liputan Media: Mahasiswi Polinema Rintis Bisnis Mandiri Dua Sisi Laundry',
      newsPublisher: 'Radar Malang / Jawa Pos',
      newsThumbnail: '/images/optimized/work-duasisi-main.webp',
    },
    {
      id: 'yarnup-brand',
      category: 'SMALL BUSINESS & CREATIVE BRAND',
      title: 'YarnUp! Studio — Handmade Accessories',
      tag: 'Small Business Owner',
      period: '2024 - Sekarang',
      badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
      summary: 'Membangun usaha aksesoris rajut buatan tangan (handmade), memproduksi konten foto katalog serta video TikTok/Reels, dan menjadi sponsor di acara kampus.',
      challenge: 'Diferensiasi visual produk handmade di media sosial.',
      strategy: 'Membuat video proses pengerjaan dan foto katalog visual rapi.',
      results: [
        'Konten Video Kreatif',
        'Katalog Produk Handmade',
        'Kemitraan Acara Kampus',
      ],
      image: '/images/optimized/work-yarnup-main.webp',
      extraImages: ['/images/optimized/work-yarnup-main.webp', '/images/optimized/work-yarnup-1.webp', '/images/optimized/proj-yarnup-main.webp'],
      link: 'https://instagram.com/yarnup.official',
      linkLabel: 'Official Store Instagram ↗',
    },
    {
      id: 'manikarumi-pr',
      category: 'PUBLIC RELATIONS & EVENT PLACEMENT',
      title: 'Manikarumi Indonesia — PR & Event Placement',
      tag: 'Public Relations Lead',
      period: '2024 - Sekarang',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      summary: 'Membangun relasi kemitraan dengan 20+ event organizer di Malang dan Jakarta untuk penempatan stan bazar, serta mengelola dokumentasi visual dan konten media sosial.',
      challenge: 'Koordinasi penempatan stan dan engagement pengunjung festival.',
      strategy: 'Komunikasi proaktif dengan mitra EO dan tata letak booth rapi.',
      results: [
        '20+ Mitra Event Organizer',
        'Operasional Stan Bazar',
        'Foto Katalog & Video TikTok',
      ],
      image: '/images/optimized/work-manikarumi-main.webp',
      extraImages: ['/images/optimized/work-manikarumi-main.webp', '/images/optimized/work-manikarumi-1.webp', '/images/optimized/work-manikarumi-2.webp'],
      link: 'https://instagram.com/manikarumi.id',
      linkLabel: 'Galeri Booth Manikarumi ↗',
    },
    {
      id: 'digivla-intern',
      category: 'SOFTWARE ENGINEERING INTERNSHIP',
      title: 'PT Digivla Indonesia — Software Engineer Intern',
      tag: 'Software & Data Systems',
      period: '2024 - 2025',
      badgeColor: 'bg-blue-100 text-blue-900 border-blue-300',
      summary: 'Mengembangkan sistem deteksi koran internal perusahaan menggunakan Python, melakukan pemeliharaan fitur, serta pengujian dan validasi aplikasi internal.',
      challenge: 'Automasi deteksi artikel koran untuk monitoring media.',
      strategy: 'Pengembangan script Python dan pengujian fitur berkelanjutan.',
      results: [
        'Python Automation',
        'Deteksi Berita Koran',
        'Pengujian Fitur Aplikasi',
      ],
      tools: ['Laravel 10', 'PHP 8.2', 'MySQL', 'Python 3.10', 'YOLO / RT-DETR', 'OpenCV', 'Tailwind CSS', 'REST API'],
      image: '/images/optimized/work-digivla-main.webp',
      extraImages: ['/images/optimized/work-digivla-main.webp', '/images/optimized/work-digivla-1.webp', '/images/optimized/proj-digivla-3.webp'],
      link: 'https://digivla.id',
      linkLabel: 'Portal Digivla Intelligence ↗',
    },
  ],
  projects: [
    {
      id: 'surveyku',
      category: 'CAMPUS PROJECT (D4 SIB)',
      title: 'Website SurveyKu — Academic Survey Platform',
      tag: 'Web & Systems Development',
      period: '2023 - 2024',
      badgeColor: 'bg-purple-100 text-purple-900 border-purple-300',
      summary: 'Merancang arsitektur antarmuka UI/UX dan basis data relasional untuk sistem pengumpulan kuesioner dan evaluasi kepuasan mahasiswa secara daring.',
      challenge: 'Mempermudah distribusi kuesioner dan visualisasi data hasil survei responden secara realtime.',
      strategy: 'Perancangan prototipe Figma berorientasi user-centric dan pemodelan relasional database terstruktur.',
      results: [
        'UI/UX Prototyping Figma',
        'Relational Database Schema',
        'Realtime Analytics & Feedback',
      ],
      tools: ['PostgreSQL', 'Laravel', 'Prisma ORM', 'Bootstrap 5', 'Chart.js', 'Figma'],
      image: '/images/optimized/proj-surveyku-main.webp',
      extraImages: ['/images/optimized/proj-surveyku-main.webp', '/images/optimized/proj-surveyku-1.webp', '/images/optimized/proj-surveyku-2.webp', '/images/optimized/proj-surveyku-3.webp'],
      link: 'https://polinema.ac.id',
      linkLabel: 'Detail Riset SurveyKu ↗',
    },
    {
      id: 'media-monitor',
      category: 'ACADEMIC PYTHON AUTOMATION',
      title: 'Media Monitoring & News Detection Automation',
      tag: 'Python Automation & Data',
      period: '2023',
      badgeColor: 'bg-blue-100 text-blue-900 border-blue-300',
      summary: 'Proyek otomasi pengenalan pola artikel berita koran cetak ke format data terstruktur menggunakan script Python dan image processing.',
      challenge: 'Automasi ekstraksi berita cetak secara cepat dan akurat.',
      strategy: 'Penerapan modul Python regex dan image processing pipeline.',
      results: [
        'Python Regex Pipeline',
        'Data Extraction Accuracy',
        'Dokumentasi Pengujian Sistem',
      ],
      tools: ['Python', 'Regex', 'Image Processing'],
      image: '/images/optimized/proj-netra-main.webp',
      extraImages: ['/images/optimized/proj-netra-main.webp', '/images/optimized/proj-netra-1.webp', '/images/optimized/proj-netra-2.webp', '/images/optimized/proj-netra-3.webp', '/images/optimized/proj-netra-4.webp', '/images/optimized/proj-digivla-main.webp', '/images/optimized/proj-digivla-1.webp'],
      link: 'https://polinema.ac.id',
      linkLabel: 'Dokumentasi Riset TI ↗',
    },
    {
      id: 'jti-certify',
      category: 'ACADEMIC CREDENTIAL PORTAL',
      title: 'JTI Certify — Mahasiswa TI Credential System',
      tag: 'Information Systems',
      period: '2023',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      summary: 'Perancangan sistem informasi portofolio dan verifikasi sertifikat prestasi akademik mahasiswa Jurusan Teknologi Informasi.',
      challenge: 'Verifikasi keaslian sertifikat lomba dan arsip prestasi mahasiswa.',
      strategy: 'Pembuatan skema database relasional dan antarmuka verifikasi yang aman.',
      results: [
        'Sistem Arsip Prestasi',
        'Verifikasi Sertifikat Digital',
        'Pengujian Fungsionalitas',
      ],
      tools: ['React.js', 'React Native', 'Tailwind CSS', 'Figma', 'Axios', 'RESTful API'],
      image: '/images/optimized/proj-jti-main.webp',
      extraImages: ['/images/optimized/proj-jti-main.webp', '/images/optimized/proj-jti-1.webp', '/images/optimized/proj-jti-2.webp', '/images/optimized/proj-jti-3.webp'],
      link: 'https://polinema.ac.id',
      linkLabel: 'Portal Akademik JTI ↗',
    },
    {
      id: 'sales-dashboard',
      category: 'BUSINESS DATA MODELING',
      title: 'Sales Performance & Business Analytics Dashboard',
      tag: 'Business Analytics & Data',
      period: '2023',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      summary: 'Pemodelan data analitik penjualan dan rekonsiliasi kas berbasis spreadsheet formula tingkat lanjut untuk visualisasi KPI bisnis.',
      challenge: 'Membaca tren transaksi penjualan harian dan perputaran stok barang.',
      strategy: 'Formula lookup dinamis, pivot table, dan chart performa interaktif.',
      results: [
        'Financial KPI Modeling',
        'Automated Cash Reconciliation',
        'Visual Chart Summary',
      ],
      tools: ['Microsoft Power BI', 'Google Looker Studio', 'Microsoft Excel', 'SQL', 'Power Query & DAX'],
      image: '/images/optimized/proj-sales-main.webp',
      extraImages: ['/images/optimized/proj-sales-main.webp', '/images/optimized/proj-sales-1.webp'],
      link: 'https://polinema.ac.id',
      linkLabel: 'Laporan Pemodelan Bisnis ↗',
    },
    {
      id: 'bpc-canvas',
      category: 'BUSINESS PLAN & FEASIBILITY',
      title: 'Business Model Canvas & Market Feasibility Plan',
      tag: 'Strategic Planning & BMC',
      period: '2024',
      badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
      summary: 'Perumusan rencana bisnis komprehensif, analisis pasar 9 blok BMC, dan proyeksi arus kas keuangan untuk kompetisi bisnis nasional.',
      challenge: 'Menyusun strategi penetrasi pasar dengan diferensiasi nilai yang kuat.',
      strategy: 'Riset kompetitor mendalam, customer persona, dan validasi finansial.',
      results: [
        '9-Block BMC Formulation',
        'Market Penetration Strategy',
        'Financial Projections (3Y)',
      ],
      image: '/images/optimized/award-edutalk-idea.webp',
      extraImages: ['/images/optimized/award-edutalk-idea.webp', '/images/optimized/award-edutalk-team.webp', '/images/optimized/award-bc-cert.webp'],
      link: 'https://unisma.ac.id',
      linkLabel: 'Proposal Inovasi Bisnis ↗',
    },
    {
      id: 'creative-campaign',
      category: 'CREATIVE MARKETING & E-COMMERCE',
      title: 'E-Commerce & Digital Content Creative Strategy',
      tag: 'Digital Marketing & Content',
      period: '2023 - Sekarang',
      badgeColor: 'bg-indigo-100 text-indigo-900 border-indigo-300',
      summary: 'Perencanaan kalender konten media sosial, produksi video pendek berdaya jangkau tinggi, serta eksekusi kampanye promosi produk kreatif.',
      challenge: 'Meningkatkan retensi penonton dan interaksi organik di platform media sosial.',
      strategy: 'Storytelling berdurasi singkat yang informatif dengan visual hooks kuat pada 3 detik pertama.',
      results: [
        'Editorial Content Calendar',
        'Short-Form Video Production',
        'Organic Reach & Engagement Surge',
      ],
      image: '/images/optimized/proj-yarnup-main.webp',
      extraImages: ['/images/optimized/proj-yarnup-main.webp', '/images/optimized/proj-yarnup-1.webp', '/images/optimized/proj-yarnup-2.webp', '/images/optimized/proj-yarnup-3.webp', '/images/optimized/proj-sosmed-main.webp', '/images/optimized/proj-sosmed-1.webp', '/images/optimized/proj-video-main.webp'],
      link: 'https://instagram.com/chikalnazmi',
      linkLabel: 'Lihat Portfolio Konten ↗',
    },
  ],
  awards: [
    {
      year: '2024',
      rank: '1st Winner',
      rankBadge: 'bg-rose-dark text-white',
      title: 'National Fest Business Plan Competition 2024',
      organizer: 'Fakultas Ekonomi dan Bisnis, Universitas Islam Malang',
      scope: 'Tingkat Nasional',
      desc: 'Juara 1 dalam perancangan ide dan rencana bisnis mahasiswa tingkat nasional.',
      certImg: '/images/optimized/award-edutalk-1st.webp',
      eventImg: '/images/optimized/award-edutalk-stage1.webp',
      link: 'https://unisma.ac.id',
      linkLabel: 'Liputan Berita Unisma ↗',
    },
    {
      year: '2024',
      rank: 'Top 5 Finalist',
      rankBadge: 'bg-rose-dusty text-white',
      title: 'National Business Plan Competition (BPC) 2024',
      organizer: 'Universitas Negeri Padang',
      scope: 'Tingkat Nasional',
      desc: 'Masuk jajaran 5 proposal bisnis terpilih pada kompetisi tingkat nasional.',
      certImg: '/images/optimized/award-edutalk-gold.webp',
      eventImg: '/images/optimized/award-edutalk-stage2.webp',
      link: 'https://unp.ac.id',
      linkLabel: 'Warta Kompetisi UNP ↗',
    },
    {
      year: '2023',
      rank: '1st Winner',
      rankBadge: 'bg-rose-dark text-white',
      title: 'Lomba Business Plan Mahasiswa 2023',
      organizer: 'Politeknik Negeri Malang',
      scope: 'Tingkat Institusi',
      desc: 'Meraih Juara 1 dalam kompetisi business plan mahasiswa tingkat kampus.',
      certImg: '/images/optimized/award-bc-cert.webp',
      eventImg: '/images/optimized/award-bc-zoom.webp',
      link: 'https://polinema.ac.id',
      linkLabel: 'Pengumuman Resmi Polinema ↗',
    },
    {
      year: '2023',
      rank: 'Top 5 Finalist',
      rankBadge: 'bg-rose-dusty text-white',
      title: 'National Business Plan Competition 2023',
      organizer: 'Universitas Brawijaya',
      scope: 'Tingkat Nasional',
      desc: 'Finalis 5 besar dalam kompetisi rencana bisnis mahasiswa nasional.',
      certImg: '/images/optimized/award-edutalk-idea.webp',
      eventImg: '/images/optimized/award-edutalk-stage3.webp',
      link: 'https://ub.ac.id',
      linkLabel: 'Rilis Berita UB ↗',
    },
    {
      year: '2023',
      rank: '2nd Winner',
      rankBadge: 'bg-forest text-white',
      title: 'National Fest Business Plan Competition 2023',
      organizer: 'Fakultas Ekonomi dan Bisnis, Universitas Islam Malang',
      scope: 'Tingkat Nasional',
      desc: 'Juara 2 dalam perumusan ide dan strategi pemasaran produk.',
      certImg: '/images/optimized/award-def-cert.webp',
      eventImg: '/images/optimized/award-def-prize.webp',
      link: 'https://unisma.ac.id',
      linkLabel: 'Arsip Berita Nasional ↗',
    },
    {
      year: '2022',
      rank: '2nd Winner',
      rankBadge: 'bg-forest text-white',
      title: 'Business Plan Competition Nasional 2022',
      organizer: 'Universitas Muhammadiyah Malang',
      scope: 'Tingkat Nasional',
      desc: 'Juara 2 dalam perancangan proposal bisnis kreatif mahasiswa.',
      certImg: '/images/optimized/award-edutalk-team.webp',
      eventImg: '/images/optimized/award-stage-manikarumi.webp',
      link: 'https://umm.ac.id',
      linkLabel: 'Publikasi UMM ↗',
    },
    {
      year: '2022',
      rank: 'Best Speaker',
      rankBadge: 'bg-rose-dark text-white',
      title: 'National Business Plan Competition 2022',
      organizer: 'Universitas Negeri Surabaya',
      scope: 'Tingkat Nasional',
      desc: 'Penghargaan Pembicara Terbaik dalam presentasi bisnis dan sesi tanya jawab.',
      certImg: '/images/optimized/cert-compfest.webp',
      eventImg: '/images/optimized/award-efest-trophy.webp',
      link: 'https://unesa.ac.id',
      linkLabel: 'Dokumentasi Unesa ↗',
    },
  ],
  academic: {
    badge: 'Formal Degree',
    period: '2020 – 2024',
    degree: 'Sarjana Terapan Sistem Informasi Bisnis (D4 SIB)',
    institution: 'Jurusan Teknologi Informasi — Politeknik Negeri Malang',
    gpaTitle: 'Academic Standing',
    gpaValue: '3.73',
    toeicTitle: 'Global English Proficiency',
    toeicScore: '775',
    toeicLevel: 'Working Proficiency',
    description: 'Mengombinasikan tata kelola proses bisnis hulu-ke-hilir, pemodelan data relasional, serta strategi penetrasi pasar dengan kemampuan komunikasi bahasa Inggris standar multinasional.',
    images: ['/11.webp', '/12.webp', '/16.webp'],
  },
  skills: [
    {
      id: 'tech',
      title: 'IT & Digital Systems',
      subtitle: 'Technical Skills',
      type: 'hard',
      icon: '',
      badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-300',
      description: 'Keahlian sistem informasi, riset pengguna, dan perancangan prototipe antarmuka digital.',
      skills: [
        'html/css fundamental',
        'UI/UX Research',
        'Figma Prototyping',
        'Design System',
        'Usability Testing',
        'Database Management',
      ],
    },
    {
      id: 'business',
      title: 'Business & Operations',
      subtitle: 'Business Skills',
      type: 'hard',
      icon: '',
      badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
      description: 'Penyusunan alur operasional, riset pasar, dan kelayakan pemodelan bisnis.',
      skills: [
        'Business Model Canvas',
        'Standard Operating Procedure (SOP)',
        'Market Research',
        'Financial Feasibility',
        'Inventory & Cash Reconciliation',
        'B2B Partnership Strategy',
      ],
    },
    {
      id: 'creative',
      title: 'Creative & Media',
      subtitle: 'Creative Skills',
      type: 'hard',
      icon: '',
      badgeColor: 'bg-rose-100 text-rose-900 border-rose-300',
      description: 'Pembuatan konten visual, video pendek media sosial, dan penceritaan brand.',
      skills: [
        'Branding',
        'CapCut & Video Editing',
        'Content Storytelling',
        'Social Media Strategy',
        'Visual Layout Design',
        'Product Photography Direction',
      ],
    },
    {
      id: 'soft',
      title: 'Personal Skills',
      subtitle: 'Personal Strengths',
      type: 'soft',
      icon: '',
      badgeColor: 'bg-purple-100 text-purple-900 border-purple-300',
      description: 'Kemampuan komunikasi, kepemimpinan, dan kerja sama tim.',
      skills: [
        'Creative & Collaborative',
        'Proactive Problem Solving',
        'Strategic Communication',
        'Responsibility & High Ownership',
        'Cross-Functional Collaboration',
      ],
    },
  ],
  certifications: [
    {
      id: 'revou-dm',
      title: 'Intro to Digital Marketing',
      issuer: 'RevoU',
      year: '2024',
      tag: 'Marketing Strategy',
      badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
      image: '/images/optimized/cert-revou.webp',
      desc: 'Sertifikasi intensif perumusan digital marketing framework, strategi social media ads, riset target audiens, dan optimasi conversion funnel.',
      link: 'https://revou.co',
      linkLabel: 'Verifikasi RevoU ↗',
    },
    {
      id: 'myskill-da',
      title: 'Data Analysis Fundamental',
      issuer: 'MySkill',
      year: '2024',
      tag: 'Business Analytics',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      image: '/9.png',
      desc: 'Pondasi analisis data bisnis, statistik deskriptif, visualisasi grafik data interaktif, dan penarikan insight untuk pengambilan keputusan strategis.',
      link: 'https://myskill.id',
      linkLabel: 'Verifikasi MySkill ↗',
    },
    {
      id: 'myskill-campaign',
      title: 'Creating Marketing Campaign',
      issuer: 'MySkill',
      year: '2024',
      tag: 'Brand Campaign',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
      image: '/7.png',
      desc: 'Perancangan pesan kampanye kreatif, copywriting terstruktur, pemilihan kanal distribusi konten, serta pengukuran KPI reach dan konversi.',
      link: 'https://myskill.id',
      linkLabel: 'Verifikasi MySkill ↗',
    },
    {
      id: 'myskill-excel',
      title: 'VLOOKUP & HLOOKUP Mastery',
      issuer: 'MySkill',
      year: '2023',
      tag: 'Spreadsheet Modeling',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      image: '/15.png',
      desc: 'Teknik pengolahan dan rekonsiliasi data kompleks skala besar menggunakan fungsi pencarian tabel dan formula lookup tingkat lanjut Microsoft Excel.',
      link: 'https://myskill.id',
      linkLabel: 'Verifikasi MySkill ↗',
    },
    {
      id: 'toeic-ets',
      title: 'Official TOEIC Certification (Score 775)',
      issuer: 'ETS / ITC Indonesia',
      year: '2024',
      tag: 'English Proficiency',
      badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
      image: '/images/optimized/cert-toeic.webp',
      desc: 'Sertifikasi kemahiran bahasa Inggris internasional dengan skor resmi 775 (Professional Working Proficiency) untuk komunikasi bisnis global.',
      link: 'https://itc-indonesia.com',
      linkLabel: 'Sertifikat Resmi TOEIC ↗',
    },
  ],
  organizations: [
    {
      id: 'gdsc',
      period: '2024 - Sekarang',
      role: 'Google Student Ambassador',
      institution: 'Google Developer Student Clubs (GDSC) Polinema',
      tag: 'Campus Leadership & Tech Community',
      desc: 'Representatif ekosistem Google di kampus, memfasilitasi sesi pengenalan teknologi dan kegiatan komunitas mahasiswa.',
      highlights: ['Google Ecosystem', 'Tech Workshops', 'Komunitas Mahasiswa'],
      images: ['/images/optimized/org-gsa-cert.webp', '/images/optimized/org-gsa-feed.webp', '/images/optimized/org-gsa-story.webp'],
    },
    {
      id: 'hmti',
      period: '2023 - 2024',
      role: 'Vice Chairwoman (Wakil Ketua Himpunan)',
      institution: 'Himpunan Mahasiswa Teknologi Informasi (HMTI) Polinema',
      tag: 'Executive Governance',
      desc: 'Membantu koordinasi lintas divisi dan mendukung kelancaran pelaksanaan program kerja mahasiswa Jurusan TI.',
      highlights: ['Koordinasi Divisi', 'Program Kerja Mahasiswa', 'Aspirasi Mahasiswa'],
      images: ['/images/optimized/org-hmti-podium1.webp', '/images/optimized/org-hmti-cert.webp', '/images/optimized/org-hmti-team.webp'],
    },
    {
      id: 'kpu',
      period: '2023',
      role: 'Secretary of General Election',
      institution: 'Komisi Pemilihan Umum Mahasiswa Jurusan TI',
      tag: 'Administrative & Electoral Governance',
      desc: 'Mengelola tata kelola administrasi, surat-menyurat, dan dokumentasi pada pemilihan umum raya himpunan mahasiswa.',
      highlights: ['Administrasi Pemilu', 'Verifikasi Berkas', 'Dokumentasi Acara'],
      images: ['/images/optimized/org-kpu-team.webp', '/images/optimized/org-kpu-cert.webp', '/images/optimized/org-kpu-desk.webp'],
    },
    {
      id: 'pkkmb',
      period: '2023',
      role: 'Chief Executive of New Student Orientation',
      institution: 'PKKMB Mahasiswa Baru Jurusan TI Polinema',
      tag: 'Operations & Event Leadership',
      desc: 'Mengkoordinasikan kepanitiaan dalam penyelenggaraan orientasi mahasiswa baru jurusan TI.',
      highlights: ['Koordinasi Panitia', 'Alur Acara', 'Penyambutan Mahasiswa Baru'],
      images: ['/images/optimized/org-pkkmb-stage.webp', '/images/optimized/org-pkkmb-cert.webp', '/images/optimized/org-pkkmb-crowd.webp'],
    },
    {
      id: 'kpm',
      period: '2022 - 2023',
      role: 'Store Staff & Merchandise Logistics',
      institution: 'UKM Korps Protokoler Mahasiswa (KPM) Polinema',
      tag: 'Retail & Inventory Management',
      desc: 'Membantu pengelolaan stok merchandise dan pencatatan transaksi kasir seragam UKM.',
      highlights: ['Merchandise Organisasi', 'Pelayanan Transaksi', 'Pencatatan Kasir'],
      images: ['/images/optimized/org-mengajar-mcc.webp', '/images/optimized/org-mengajar-cert.webp', '/images/optimized/org-mengajar-class.webp'],
    },
  ],
};


// ============================================================================
// SINGLE SOURCE OF TRUTH (SUPABASE CLOUD DATABASE - ZERO LOCALSTORAGE)
// ============================================================================

import { supabase, isSupabaseConfigured } from './supabase';

const EVENT_NAME = 'chikal_portfolio_updated';
const CHANNEL_NAME = 'chikal_portfolio_sync';
const STORAGE_KEY = 'chikal_portfolio_content_v7';

// In-memory active state cache for ultra-fast synchronous reads
let activePortfolioData: PortfolioData = DEFAULT_PORTFOLIO_DATA;

/**
 * Normalizes and ensures all required sections exist without destructively 
 * overriding or re-injecting deleted items into user arrays.
 */
const DANGEROUS_SCHEME_RE = /^\s*(?:javascript|data|vbscript)\s*:/i;

export function isDangerousUrl(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  // eslint-disable-next-line no-control-regex
  const cleaned = value.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  return DANGEROUS_SCHEME_RE.test(cleaned);
}

export function sanitizeSafeUrl(value: unknown, allowMailto = false): string {
  if (typeof value !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  const trimmed = value.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!trimmed) return '';
  if (DANGEROUS_SCHEME_RE.test(trimmed)) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  if (trimmed.startsWith('#') || trimmed.startsWith('?')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return trimmed;
    if (allowMailto && parsed.protocol === 'mailto:') return trimmed;
  } catch {
    return '';
  }
  return '';
}

export function containsDangerousPortfolioUrl(payload: Partial<PortfolioData>): boolean {
  const candidates: unknown[] = [];
  if (payload.socials) {
    candidates.push(
      payload.socials.whatsapp,
      payload.socials.linkedin,
      payload.socials.instagram,
      payload.socials.tiktok,
      payload.socials.youtube,
      payload.socials.medium,
      payload.socials.email
    );
  }
  if (payload.creatorAccounts) {
    for (const acc of Object.values(payload.creatorAccounts)) {
      if (!acc) continue;
      candidates.push(acc.centerLink, acc.leftPhoneLink, acc.rightPhoneLink, acc.link);
    }
  }
  for (const list of [payload.experiences, payload.projects]) {
    for (const item of list || []) {
      if (!item) continue;
      candidates.push(item.link, item.linkThumbnail, item.newsLink, item.newsThumbnail);
    }
  }
  for (const a of payload.awards || []) {
    if (!a) continue;
    candidates.push(a.link, a.videoLink);
  }
  for (const o of payload.organizations || []) {
    if (!o) continue;
    candidates.push(o.link);
  }
  for (const c of payload.certifications || []) {
    if (!c) continue;
    candidates.push(c.link);
  }
  if (payload.prologue) {
    candidates.push(payload.prologue.portfolioPdfUrl, payload.prologue.cvPdfUrl);
  }
  if (payload.footer) {
    candidates.push(payload.footer.substackUrl);
  }
  return candidates.some((u) => isDangerousUrl(u));
}

export function cleanPortfolioData(raw?: Partial<PortfolioData> | null): PortfolioData {
  if (!raw) return DEFAULT_PORTFOLIO_DATA;

  const cleanCreator = (src: Record<string, CreatorAccount>): Record<string, CreatorAccount> => {
    const out: Record<string, CreatorAccount> = {};
    for (const [k, acc] of Object.entries(src)) {
      if (!acc) continue;
      out[k] = {
        ...acc,
        centerLink: sanitizeSafeUrl(acc.centerLink),
        leftPhoneLink: sanitizeSafeUrl(acc.leftPhoneLink),
        rightPhoneLink: sanitizeSafeUrl(acc.rightPhoneLink),
        link: sanitizeSafeUrl(acc.link),
      };
    }
    return out;
  };

  const cleanDocs = (list: ProjectDoc[]): ProjectDoc[] =>
    list.map((item) => ({
      ...item,
      link: sanitizeSafeUrl(item.link),
      linkThumbnail: sanitizeSafeUrl(item.linkThumbnail),
      newsLink: sanitizeSafeUrl(item.newsLink),
      newsThumbnail: sanitizeSafeUrl(item.newsThumbnail),
    }));

  const rawSocials = raw.socials ? { ...DEFAULT_PORTFOLIO_DATA.socials, ...raw.socials } : DEFAULT_PORTFOLIO_DATA.socials;
  const cleanWaNumber =
    rawSocials.whatsappNumber && rawSocials.whatsappNumber.replace(/\D/g, '') !== '6281234567890'
      ? rawSocials.whatsappNumber
      : '';
  const cleanWaUrl =
    rawSocials.whatsapp && !rawSocials.whatsapp.includes('6281234567890')
      ? sanitizeSafeUrl(rawSocials.whatsapp)
      : '';

  return {
    ...raw,
    hero: raw.hero ? { ...DEFAULT_PORTFOLIO_DATA.hero, ...raw.hero } : DEFAULT_PORTFOLIO_DATA.hero,
    prologue: raw.prologue
      ? {
          ...raw.prologue,
          portfolioPdfUrl: raw.prologue.portfolioPdfUrl ? sanitizeSafeUrl(raw.prologue.portfolioPdfUrl) : raw.prologue.portfolioPdfUrl,
          cvPdfUrl: raw.prologue.cvPdfUrl ? sanitizeSafeUrl(raw.prologue.cvPdfUrl) : raw.prologue.cvPdfUrl,
        }
      : undefined,
    academic: raw.academic || DEFAULT_PORTFOLIO_DATA.academic,
    socials: {
      ...rawSocials,
      whatsappNumber: cleanWaNumber,
      whatsapp: cleanWaUrl,
      linkedin: sanitizeSafeUrl(rawSocials.linkedin),
      instagram: sanitizeSafeUrl(rawSocials.instagram),
      tiktok: sanitizeSafeUrl(rawSocials.tiktok),
      youtube: sanitizeSafeUrl(rawSocials.youtube),
      medium: sanitizeSafeUrl(rawSocials.medium),
      email: isDangerousUrl(rawSocials.email) ? '' : rawSocials.email,
    },
    creatorAccounts: cleanCreator(raw.creatorAccounts || DEFAULT_PORTFOLIO_DATA.creatorAccounts),
    experiences: cleanDocs(Array.isArray(raw.experiences) ? raw.experiences : (DEFAULT_PORTFOLIO_DATA.experiences || [])),
    projects: cleanDocs(Array.isArray(raw.projects) ? raw.projects : DEFAULT_PORTFOLIO_DATA.projects),
    awards: (Array.isArray(raw.awards) ? raw.awards : DEFAULT_PORTFOLIO_DATA.awards).map((a) => ({
      ...a,
      link: sanitizeSafeUrl(a.link),
      videoLink: sanitizeSafeUrl(a.videoLink),
    })),
    organizations: (Array.isArray(raw.organizations) ? raw.organizations : (DEFAULT_PORTFOLIO_DATA.organizations || [])).map((o) => ({
      ...o,
      link: sanitizeSafeUrl(o.link),
    })),
    skills: Array.isArray(raw.skills) ? raw.skills : (DEFAULT_PORTFOLIO_DATA.skills || []),
    certifications: (Array.isArray(raw.certifications) ? raw.certifications : (DEFAULT_PORTFOLIO_DATA.certifications || [])).map((c) => ({
      ...c,
      link: sanitizeSafeUrl(c.link),
    })),
    footer: raw.footer
      ? {
          ...raw.footer,
          substackUrl: raw.footer.substackUrl ? sanitizeSafeUrl(raw.footer.substackUrl) : raw.footer.substackUrl,
        }
      : undefined,
  };
}

/**
 * Synchronously returns current active in-memory portfolio data without reading localStorage,
 * ensuring SSR and initial client hydration render identical output.
 */
export function getPortfolioData(): PortfolioData {
  return activePortfolioData;
}

/**
 * Sets current in-memory data, writes to localStorage, and broadcasts update across all open tabs/components.
 */
export function setPortfolioDataLocally(data: PortfolioData): void {
  activePortfolioData = data;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Could not write to localStorage:', e);
    }

    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: data }));
    try {
      if ('BroadcastChannel' in window) {
        const bc = new BroadcastChannel(CHANNEL_NAME);
        bc.postMessage({ type: 'PORTFOLIO_DATA_UPDATED', data });
        bc.close();
      }
    } catch {}
  }
}

/**
 * Fetches portfolio content from Supabase Cloud Database via the server API.
 * Gracefully falls back to localStorage if Supabase is paused or offline.
 */
export async function fetchPortfolioDataFromSupabase(): Promise<PortfolioData | null> {
  if (typeof window === 'undefined') {
    return activePortfolioData;
  }

  // Load from localStorage immediately so user edits are instantly preserved
  try {
    const local = localStorage.getItem(STORAGE_KEY);
    if (local) {
      const parsed = JSON.parse(local);
      if (parsed && typeof parsed === 'object') {
        activePortfolioData = cleanPortfolioData(parsed);
      }
    }
  } catch {}

  try {
    const res = await fetch('/api/portfolio', {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate' },
    });

    if (res.ok) {
      const json = await res.json();
      if (json && json.data) {
        // Only accept if source is valid and not a database error fallback
        if (json.source !== 'error-fallback' && json.source !== 'fatal-error' && json.source !== 'offline-fallback') {
          const cleaned = cleanPortfolioData(json.data);
          setPortfolioDataLocally(cleaned);
          return cleaned;
        }
      }
    }
  } catch (e) {
    console.warn('API /api/portfolio fetch error (Supabase may be paused):', e);
  }

  // Direct Supabase client query fallback
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from('portfolio_content')
        .select('content')
        .eq('id', 'main')
        .single();

      if (!error && data?.content) {
        const cleaned = cleanPortfolioData(data.content as Partial<PortfolioData>);
        setPortfolioDataLocally(cleaned);
        return cleaned;
      }
    } catch (err) {
      console.warn('Direct Supabase fetch error:', err);
    }
  }

  // Fallback to active in-memory / localStorage data
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: activePortfolioData }));
  }
  return activePortfolioData;
}

// Helper to upload any residual raw data-url base64 images before saving
async function uploadDataUrl(dataUrl: string, prefix = 'photo'): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return dataUrl;
  try {
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const ext = blob.type.split('/')[1] || 'jpg';
    const filename = `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${ext}`;
    const file = new File([blob], filename, { type: blob.type });

    const formData = new FormData();
    formData.append('file', file);

    const uploadRes = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (uploadRes.ok) {
      const json = await uploadRes.json();
      if (json.url) return json.url;
    }
  } catch (err) {
    console.warn('Could not upload base64 image to storage:', err);
  }
  return dataUrl;
}

export async function sanitizeAndUploadAllImages(data: PortfolioData): Promise<PortfolioData> {
  const cloned: PortfolioData = JSON.parse(JSON.stringify(data));

  // 1. Hero Avatar
  if (cloned.hero?.avatarImg && cloned.hero.avatarImg.startsWith('data:image/')) {
    cloned.hero.avatarImg = await uploadDataUrl(cloned.hero.avatarImg, 'hero_avatar');
  }

  // 2. Academic Images
  if (cloned.academic?.images && Array.isArray(cloned.academic.images)) {
    for (let i = 0; i < cloned.academic.images.length; i++) {
      if (cloned.academic.images[i]?.startsWith('data:image/')) {
        cloned.academic.images[i] = await uploadDataUrl(cloned.academic.images[i], `academic_${i}`);
      }
    }
  }

  // 3. Creator Accounts
  if (cloned.creatorAccounts) {
    for (const key of Object.keys(cloned.creatorAccounts)) {
      const acc = cloned.creatorAccounts[key];
      if (acc.centerImg?.startsWith('data:image/')) {
        acc.centerImg = await uploadDataUrl(acc.centerImg, `creator_${key}_center`);
      }
      if (acc.leftPhoneImg?.startsWith('data:image/')) {
        acc.leftPhoneImg = await uploadDataUrl(acc.leftPhoneImg, `creator_${key}_left`);
      }
      if (acc.rightPhoneImg?.startsWith('data:image/')) {
        acc.rightPhoneImg = await uploadDataUrl(acc.rightPhoneImg, `creator_${key}_right`);
      }
    }
  }

  // 4. Experiences
  if (cloned.experiences && Array.isArray(cloned.experiences)) {
    for (let i = 0; i < cloned.experiences.length; i++) {
      const exp = cloned.experiences[i];
      if (exp.image?.startsWith('data:image/')) {
        exp.image = await uploadDataUrl(exp.image, `exp_${i}`);
      }
      if (exp.extraImages && Array.isArray(exp.extraImages)) {
        for (let j = 0; j < exp.extraImages.length; j++) {
          if (exp.extraImages[j]?.startsWith('data:image/')) {
            exp.extraImages[j] = await uploadDataUrl(exp.extraImages[j], `exp_${i}_extra_${j}`);
          }
        }
      }
      if (exp.linkThumbnail?.startsWith('data:image/')) {
        exp.linkThumbnail = await uploadDataUrl(exp.linkThumbnail, `exp_${i}_link_thumb`);
      }
      if (exp.newsThumbnail?.startsWith('data:image/')) {
        exp.newsThumbnail = await uploadDataUrl(exp.newsThumbnail, `exp_${i}_news_thumb`);
      }
    }
  }

  // 5. Projects
  if (cloned.projects && Array.isArray(cloned.projects)) {
    for (let i = 0; i < cloned.projects.length; i++) {
      const proj = cloned.projects[i];
      if (proj.image?.startsWith('data:image/')) {
        proj.image = await uploadDataUrl(proj.image, `proj_${i}`);
      }
      if (proj.extraImages && Array.isArray(proj.extraImages)) {
        for (let j = 0; j < proj.extraImages.length; j++) {
          if (proj.extraImages[j]?.startsWith('data:image/')) {
            proj.extraImages[j] = await uploadDataUrl(proj.extraImages[j], `proj_${i}_extra_${j}`);
          }
        }
      }
      if (proj.linkThumbnail?.startsWith('data:image/')) {
        proj.linkThumbnail = await uploadDataUrl(proj.linkThumbnail, `proj_${i}_link_thumb`);
      }
      if (proj.newsThumbnail?.startsWith('data:image/')) {
        proj.newsThumbnail = await uploadDataUrl(proj.newsThumbnail, `proj_${i}_news_thumb`);
      }
    }
  }

  // 6. Awards
  if (cloned.awards && Array.isArray(cloned.awards)) {
    for (let i = 0; i < cloned.awards.length; i++) {
      const aw = cloned.awards[i];
      if (aw.certImg?.startsWith('data:image/')) {
        aw.certImg = await uploadDataUrl(aw.certImg, `award_${i}_cert`);
      }
      if (aw.eventImg?.startsWith('data:image/')) {
        aw.eventImg = await uploadDataUrl(aw.eventImg, `award_${i}_event`);
      }
      if (aw.extraImages && Array.isArray(aw.extraImages)) {
        for (let j = 0; j < aw.extraImages.length; j++) {
          if (aw.extraImages[j]?.startsWith('data:image/')) {
            aw.extraImages[j] = await uploadDataUrl(aw.extraImages[j], `award_${i}_extra_${j}`);
          }
        }
      }
    }
  }

  // 7. Certifications
  if (cloned.certifications && Array.isArray(cloned.certifications)) {
    for (let i = 0; i < cloned.certifications.length; i++) {
      const cert = cloned.certifications[i];
      if (cert.image?.startsWith('data:image/')) {
        cert.image = await uploadDataUrl(cert.image, `cert_${i}`);
      }
      if (cert.extraImages && Array.isArray(cert.extraImages)) {
        for (let j = 0; j < cert.extraImages.length; j++) {
          if (cert.extraImages[j]?.startsWith('data:image/')) {
            cert.extraImages[j] = await uploadDataUrl(cert.extraImages[j], `cert_${i}_extra_${j}`);
          }
        }
      }
    }
  }

  // 8. Organizations
  if (cloned.organizations && Array.isArray(cloned.organizations)) {
    for (let i = 0; i < cloned.organizations.length; i++) {
      const org = cloned.organizations[i];
      if (org.images && Array.isArray(org.images)) {
        for (let j = 0; j < org.images.length; j++) {
          if (org.images[j]?.startsWith('data:image/')) {
            org.images[j] = await uploadDataUrl(org.images[j], `org_${i}_img_${j}`);
          }
        }
      }
    }
  }

  return cloned;
}

export interface SaveResult {
  success: boolean;
  isLocalFallback?: boolean;
  unauthorized?: boolean;
  data?: PortfolioData;
  message?: string;
  error?: string;
}

/**
 * Saves portfolio data directly to Supabase Cloud Database via the server API,
 * and maintains resilient localStorage backup so user edits/photos are never lost.
 */
export async function savePortfolioData(data: PortfolioData): Promise<SaveResult> {
  if (typeof window === 'undefined') {
    return { success: false, data, error: 'Window not defined' };
  }

  // 1. Sanitize any base64 images so the payload remains tiny (<25KB)
  const cleanData = await sanitizeAndUploadAllImages(data);

  // 2. ALWAYS save to localStorage & memory cache first to guarantee zero loss
  setPortfolioDataLocally(cleanData);

  // 3. Submit directly to Server API (which uses Supabase Service Role Key)
  try {
    const res = await fetch('/api/portfolio', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cleanData),
    });

    const json = await res.json().catch(() => ({}));

    if (res.status === 401 || res.status === 403) {
      return {
        success: false,
        unauthorized: true,
        data: cleanData,
        error: json.error || 'Sesi admin berakhir atau belum login. Silakan login kembali.',
      };
    }

    if (res.ok && json.success) {
      return {
        success: true,
        isLocalFallback: false,
        data: cleanData,
        message: 'Perubahan berhasil disimpan ke Cloud Database Supabase & Browser!',
      };
    } else {
      // Cloud database failed (e.g. Supabase paused or 503), but locally saved!
      console.warn('Cloud database sync issue, saved locally:', json.error || res.status);
      return {
        success: true,
        isLocalFallback: true,
        data: cleanData,
        message: 'Tersimpan di Browser Lokal! (Database Supabase sedang dijeda/paused).',
        error: json.error || `Server responded with status ${res.status}`,
      };
    }
  } catch (err: any) {
    console.warn('Error saving to /api/portfolio, saved locally:', err);
    return {
      success: true,
      isLocalFallback: true,
      data: cleanData,
      message: 'Tersimpan di Browser Lokal! (Database Supabase sedang dijeda/paused).',
      error: err?.message || 'Gagal tersambung ke database Supabase Cloud.',
    };
  }
}

export interface DraftStatusResponse {
  data: PortfolioData;
  hasDraft: boolean;
  hasBackup: boolean;
  draftUpdatedAt: string | null;
  liveUpdatedAt: string | null;
  backupUpdatedAt: string | null;
}

export async function fetchPortfolioDraftFromSupabase(): Promise<DraftStatusResponse | null> {
  if (typeof window === 'undefined') return null;
  try {
    const res = await fetch('/api/portfolio?scope=draft', {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache, no-store, must-revalidate' },
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (!json?.data) return null;
    return {
      data: cleanPortfolioData(json.data),
      hasDraft: Boolean(json.hasDraft),
      hasBackup: Boolean(json.hasBackup),
      draftUpdatedAt: json.draftUpdatedAt || null,
      liveUpdatedAt: json.liveUpdatedAt || null,
      backupUpdatedAt: json.backupUpdatedAt || null,
    };
  } catch {
    return null;
  }
}

async function postPortfolioAction(
  mode: 'draft' | 'publish' | 'discard' | 'restore_backup',
  data?: PortfolioData
): Promise<SaveResult> {
  if (typeof window === 'undefined') return { success: false };
  try {
    const payload = data ? cleanPortfolioData(await sanitizeAndUploadAllImages(data)) : undefined;
    const res = await fetch('/api/portfolio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode, data: payload }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.status === 401 || res.status === 403) {
      return {
        success: false,
        unauthorized: true,
        error: json.error || 'Sesi admin berakhir atau belum login. Silakan login kembali.',
      };
    }
    if (!res.ok || !json.success) {
      return {
        success: false,
        error: json.error || `Server responded with status ${res.status}`,
      };
    }
    const cleanedResult = json.data ? cleanPortfolioData(json.data) : payload;
    if (mode === 'publish' || mode === 'restore_backup') {
      if (cleanedResult) setPortfolioDataLocally(cleanedResult);
    }
    return {
      success: true,
      data: cleanedResult,
      message: json.message,
    };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Gagal terhubung ke server.',
    };
  }
}

export function savePortfolioDraft(data: PortfolioData): Promise<SaveResult> {
  return postPortfolioAction('draft', data);
}

export function publishPortfolioData(data: PortfolioData): Promise<SaveResult> {
  return postPortfolioAction('publish', data);
}

export function discardPortfolioDraft(): Promise<SaveResult> {
  return postPortfolioAction('discard');
}

export function restorePortfolioBackup(): Promise<SaveResult> {
  return postPortfolioAction('restore_backup');
}

/**
 * Resets portfolio data to factory defaults directly in Supabase Cloud.
 */
export async function resetPortfolioData(): Promise<SaveResult> {
  if (typeof window === 'undefined') return { success: false };

  try {
    const res = await fetch('/api/portfolio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(DEFAULT_PORTFOLIO_DATA),
    });

    if (res.ok) {
      setPortfolioDataLocally(DEFAULT_PORTFOLIO_DATA);
      return { success: true, message: 'Data berhasil direset ke pengaturan default!' };
    }
  } catch (err: any) {
    console.error('Reset error:', err);
  }

  return { success: false, error: 'Gagal mereset data di server.' };
}

/**
 * Subscribes to real-time portfolio updates across components and tabs.
 */
export function subscribeToPortfolioUpdates(callback: (data: PortfolioData) => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const handleCustomEvent = (e: Event) => {
    const customEvent = e as CustomEvent<PortfolioData>;
    if (customEvent.detail) {
      callback(customEvent.detail);
    } else {
      callback(activePortfolioData);
    }
  };

  window.addEventListener(EVENT_NAME, handleCustomEvent);

  let bc: BroadcastChannel | null = null;
  if ('BroadcastChannel' in window) {
    try {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = (event) => {
        if (event.data?.type === 'PORTFOLIO_DATA_UPDATED' && event.data?.data) {
          activePortfolioData = event.data.data;
          callback(event.data.data);
        }
      };
    } catch {}
  }

  return () => {
    window.removeEventListener(EVENT_NAME, handleCustomEvent);
    if (bc) {
      bc.close();
    }
  };
}

