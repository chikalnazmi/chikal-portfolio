export type CmsSectionId =
  | 'prologue'
  | 'about'
  | 'education'
  | 'transition'
  | 'experience'
  | 'projects'
  | 'awards'
  | 'organizations'
  | 'courses'
  | 'hobbies'
  | 'contact';

export interface CmsSectionMeta {
  id: CmsSectionId;
  label: string;
  shortDesc: string;
  group: 'story' | 'career' | 'closing';
}

export const CMS_SECTIONS: CmsSectionMeta[] = [
  { id: 'prologue', label: 'Prologue & Hero', shortDesc: 'Headline, 15 Polaroids, Ornaments, PDFs', group: 'story' },
  { id: 'about', label: 'About Me', shortDesc: 'Badge, heading & paragraf bilingual', group: 'story' },
  { id: 'education', label: 'Education & Credentials', shortDesc: 'Akademik, GPA, TOEIC & BNSP', group: 'story' },
  { id: 'transition', label: 'Editorial Transition', shortDesc: 'Chapter 02 & 4 foto arsip', group: 'story' },
  { id: 'experience', label: 'Work Experience', shortDesc: 'Pengalaman kerja & urutan', group: 'career' },
  { id: 'projects', label: 'Projects & Creators', shortDesc: 'IT, Data, Social Media & akun', group: 'career' },
  { id: 'awards', label: 'Awards & Achievements', shortDesc: 'Penghargaan & sertifikat lomba', group: 'career' },
  { id: 'organizations', label: 'Organizational Experience', shortDesc: 'Jurnal organisasi & galeri', group: 'career' },
  { id: 'courses', label: 'Courses & Certifications', shortDesc: 'Kursus & sertifikat tambahan', group: 'career' },
  { id: 'hobbies', label: 'Beyond the Work', shortDesc: 'Constellation hobi & minat', group: 'closing' },
  { id: 'contact', label: 'Final Chapter & Contact', shortDesc: 'Tunnel, WhatsApp, Substack & sosial', group: 'closing' },
];

export interface CmsToast {
  type: 'success' | 'warning' | 'error';
  message: string;
  detail?: string;
}
