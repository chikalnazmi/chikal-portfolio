'use client';

import React, { useState } from 'react';
import type { FooterContent, PortfolioData, SocialLinks } from '@/lib/portfolio-store';
import { DEFAULT_FOOTER_CONTENT } from '@/components/cms/defaults';
import CmsMediaGalleryInput from '@/components/cms/CmsMediaGalleryInput';

interface ContactFooterEditorProps {
  data: PortfolioData;
  onChange: (next: PortfolioData) => void;
}

export default function ContactFooterEditor({ data, onChange }: ContactFooterEditorProps) {
  const [subTab, setSubTab] = useState<'copy' | 'gallery' | 'socials'>('copy');

  const footer: FooterContent = {
    ...DEFAULT_FOOTER_CONTENT,
    ...data.footer,
    tunnelTitle: {
      ...DEFAULT_FOOTER_CONTENT.tunnelTitle,
      ...data.footer?.tunnelTitle,
    },
    connectDesc: {
      ...DEFAULT_FOOTER_CONTENT.connectDesc,
      ...data.footer?.connectDesc,
    },
    portraitImages:
      data.footer?.portraitImages && data.footer.portraitImages.length > 0
        ? data.footer.portraitImages
        : DEFAULT_FOOTER_CONTENT.portraitImages,
    extraGalleryImages:
      data.footer?.extraGalleryImages && data.footer.extraGalleryImages.length > 0
        ? data.footer.extraGalleryImages
        : DEFAULT_FOOTER_CONTENT.extraGalleryImages,
  };

  const patchFooter = (patch: Partial<FooterContent>) => {
    onChange({
      ...data,
      footer: {
        ...footer,
        ...patch,
      },
    });
  };

  const patchSocials = (patch: Partial<SocialLinks>) => {
    onChange({
      ...data,
      socials: {
        ...data.socials,
        ...patch,
      },
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-bold text-[#24201E]">Final Chapter &amp; Contact</h2>
        <p className="text-xs text-[#667761] mt-1">
          Kelola teks tunnel penutup, galeri portrait, pesan WhatsApp, Substack, dan seluruh tautan media sosial.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#CAD7C5] pb-3">
        {[
          { id: 'copy', label: 'Tunnel & Teks Penutup' },
          { id: 'gallery', label: 'Portrait & Galeri Tunnel' },
          { id: 'socials', label: 'Social Links & Kontak' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSubTab(tab.id as typeof subTab)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
              subTab === tab.id
                ? 'bg-[#465442] text-white'
                : 'bg-[#EEF3EC] text-[#465442] hover:bg-[#DFE8DC]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {subTab === 'copy' && (
        <div className="rounded-2xl border border-[#CAD7C5] bg-white p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Tunnel Label (ID)</label>
              <input
                type="text"
                value={footer.tunnelTitle?.id || ''}
                onChange={(e) =>
                  patchFooter({
                    tunnelTitle: { id: e.target.value, en: footer.tunnelTitle?.en || '' },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Tunnel Label (EN)</label>
              <input
                type="text"
                value={footer.tunnelTitle?.en || ''}
                onChange={(e) =>
                  patchFooter({
                    tunnelTitle: { id: footer.tunnelTitle?.id || '', en: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Tunnel Subtitle</label>
              <input
                type="text"
                value={footer.tunnelSubtitle || ''}
                onChange={(e) => patchFooter({ tunnelSubtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Connect Heading</label>
              <input
                type="text"
                value={footer.connectKicker || ''}
                onChange={(e) => patchFooter({ connectKicker: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Deskripsi Kontak (ID)</label>
              <textarea
                rows={2}
                value={footer.connectDesc?.id || ''}
                onChange={(e) =>
                  patchFooter({
                    connectDesc: { id: e.target.value, en: footer.connectDesc?.en || '' },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Deskripsi Kontak (EN)</label>
              <textarea
                rows={2}
                value={footer.connectDesc?.en || ''}
                onChange={(e) =>
                  patchFooter({
                    connectDesc: { id: footer.connectDesc?.id || '', en: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Sign-Off Quote</label>
              <input
                type="text"
                value={footer.signOff || ''}
                onChange={(e) => patchFooter({ signOff: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Copyright Name</label>
              <input
                type="text"
                value={footer.copyrightName || ''}
                onChange={(e) => patchFooter({ copyrightName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Pesan Prefill WhatsApp</label>
            <input
              type="text"
              value={footer.whatsappPrefill || ''}
              onChange={(e) => patchFooter({ whatsappPrefill: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
        </div>
      )}

      {subTab === 'gallery' && (
        <div className="space-y-4">
          <CmsMediaGalleryInput
            label="Foto Portrait & Milestone Tunnel"
            images={footer.portraitImages || []}
            onChange={(next) => patchFooter({ portraitImages: next })}
          />
          <CmsMediaGalleryInput
            label="Foto Galeri Tambahan Tunnel"
            images={footer.extraGalleryImages || []}
            onChange={(next) => patchFooter({ extraGalleryImages: next })}
          />
        </div>
      )}

      {subTab === 'socials' && (
        <div className="rounded-2xl border border-[#CAD7C5] bg-white p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Email</label>
            <input
              type="email"
              value={data.socials.email}
              onChange={(e) => patchSocials({ email: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Nomor WhatsApp (628...)</label>
            <input
              type="text"
              value={data.socials.whatsappNumber}
              onChange={(e) => patchSocials({ whatsappNumber: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">LinkedIn URL</label>
            <input
              type="text"
              value={data.socials.linkedin}
              onChange={(e) => patchSocials({ linkedin: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Instagram URL</label>
            <input
              type="text"
              value={data.socials.instagram}
              onChange={(e) => patchSocials({ instagram: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">TikTok URL</label>
            <input
              type="text"
              value={data.socials.tiktok}
              onChange={(e) => patchSocials({ tiktok: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">YouTube URL</label>
            <input
              type="text"
              value={data.socials.youtube}
              onChange={(e) => patchSocials({ youtube: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Medium URL</label>
            <input
              type="text"
              value={data.socials.medium}
              onChange={(e) => patchSocials({ medium: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#2E3A2B] mb-1">Substack URL</label>
            <input
              type="text"
              value={footer.substackUrl || ''}
              onChange={(e) => patchFooter({ substackUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-[#CAD7C5] text-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
}
