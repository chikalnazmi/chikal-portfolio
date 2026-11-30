'use client';

import React from 'react';
import {
  DEFAULT_PORTFOLIO_DATA,
  type AcademicDegree,
  type CredentialHighlight,
  type PortfolioData,
} from '@/lib/portfolio-store';
import { DEFAULT_CREDENTIALS_CONTENT } from '@/components/cms/defaults';
import CmsMediaSlotInput from '@/components/cms/CmsMediaSlotInput';
import CmsMediaGalleryInput from '@/components/cms/CmsMediaGalleryInput';

interface EducationCredentialsEditorProps {
  data: PortfolioData;
  onChange: (next: PortfolioData) => void;
}

export default function EducationCredentialsEditor({
  data,
  onChange,
}: EducationCredentialsEditorProps) {
  const academic: AcademicDegree = data.academic || DEFAULT_PORTFOLIO_DATA.academic!;
  const creds: CredentialHighlight = {
    ...DEFAULT_CREDENTIALS_CONTENT,
    ...data.credentials,
  };

  const patchAcademic = (patch: Partial<AcademicDegree>) => {
    onChange({
      ...data,
      academic: { ...academic, ...patch },
    });
  };

  const patchCreds = (patch: Partial<CredentialHighlight>) => {
    onChange({
      ...data,
      credentials: { ...creds, ...patch },
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#24201E]">Education &amp; Credentials</h2>
        <p className="text-xs text-[#667761] mt-1">
          Kelola riwayat pendidikan akademik (GPA, jurusan, institusi, periode) serta kartu sertifikasi utama TOEIC &amp; BNSP.
        </p>
      </div>

      {/* Academic */}
      <div className="rounded-2xl border border-[#CAD7C5] bg-white p-5 space-y-4">
        <h3 className="text-sm font-bold text-[#24201E]">Informasi Akademik</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Gelar / Program Studi</label>
            <input
              type="text"
              value={academic.degree}
              onChange={(e) => patchAcademic({ degree: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Institusi</label>
            <input
              type="text"
              value={academic.institution}
              onChange={(e) => patchAcademic({ institution: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Periode</label>
            <input
              type="text"
              value={academic.period}
              onChange={(e) => patchAcademic({ period: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Nilai GPA</label>
            <input
              type="text"
              value={academic.gpaValue}
              onChange={(e) => patchAcademic({ gpaValue: e.target.value })}
              placeholder="3.73"
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
        </div>
      </div>

      {/* TOEIC & BNSP */}
      <div className="rounded-2xl border border-[#CAD7C5] bg-white p-5 space-y-4">
        <h3 className="text-sm font-bold text-[#24201E]">Kredensial Utama (TOEIC &amp; BNSP)</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Judul Kartu TOEIC</label>
              <input
                type="text"
                value={creds.toeicTitle || ''}
                onChange={(e) => patchCreds({ toeicTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Judul Viewer TOEIC</label>
              <input
                type="text"
                value={creds.toeicSubtitle || ''}
                onChange={(e) => patchCreds({ toeicSubtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <CmsMediaSlotInput
              label="Foto Sertifikat TOEIC"
              aspectRatio="certificate"
              defaultFit="contain"
              value={creds.toeicMedia || creds.toeicImg || ''}
              onChange={(slot) => patchCreds({ toeicImg: slot.url, toeicMedia: slot })}
            />
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Judul Kartu BNSP</label>
              <input
                type="text"
                value={creds.bnspTitle || ''}
                onChange={(e) => patchCreds({ bnspTitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-[#2E3A2B] mb-1">Judul Viewer (ID)</label>
                <input
                  type="text"
                  value={creds.bnspSubtitleId || ''}
                  onChange={(e) => patchCreds({ bnspSubtitleId: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-xl border border-[#CAD7C5] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#2E3A2B] mb-1">Judul Viewer (EN)</label>
                <input
                  type="text"
                  value={creds.bnspSubtitleEn || ''}
                  onChange={(e) => patchCreds({ bnspSubtitleEn: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-xl border border-[#CAD7C5] text-xs"
                />
              </div>
            </div>
            <CmsMediaGalleryInput
              label="Halaman Sertifikat BNSP (Depan & Belakang)"
              images={creds.bnspImages || []}
              onChange={(next) => patchCreds({ bnspImages: next })}
              mediaSlots={creds.bnspMedia}
              onChangeMediaSlots={(slots) => patchCreds({ bnspMedia: slots })}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">
            Kicker Modal Sertifikat Lainnya
          </label>
          <input
            type="text"
            value={creds.otherCertsKicker || ''}
            onChange={(e) => patchCreds({ otherCertsKicker: e.target.value })}
            placeholder="RevoU & MySkill"
            className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
          />
        </div>
      </div>
    </div>
  );
}
