'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  DEFAULT_PORTFOLIO_DATA,
  discardPortfolioDraft,
  fetchPortfolioDraftFromSupabase,
  getPortfolioData,
  publishPortfolioData,
  restorePortfolioBackup,
  savePortfolioDraft,
  type PortfolioData,
} from '@/lib/portfolio-store';
import FilmPortfolioView from '@/components/film-preview/FilmPortfolioView';
import { CMS_SECTIONS, type CmsSectionId, type CmsToast } from '@/components/cms/types';
import MediaLibraryBrowser from '@/components/cms/MediaLibraryBrowser';
import PrologueHeroEditor from '@/components/cms/sections/PrologueHeroEditor';
import AboutMeEditor from '@/components/cms/sections/AboutMeEditor';
import EducationCredentialsEditor from '@/components/cms/sections/EducationCredentialsEditor';
import TransitionEditor from '@/components/cms/sections/TransitionEditor';
import ExperienceEditor from '@/components/cms/sections/ExperienceEditor';
import ProjectsEditor from '@/components/cms/sections/ProjectsEditor';
import AwardsEditor from '@/components/cms/sections/AwardsEditor';
import OrganizationsEditor from '@/components/cms/sections/OrganizationsEditor';
import CoursesEditor from '@/components/cms/sections/CoursesEditor';
import HobbiesEditor from '@/components/cms/sections/HobbiesEditor';
import ContactFooterEditor from '@/components/cms/sections/ContactFooterEditor';

interface AdminCmsShellProps {
  adminLabel: string | null;
  onLogout: () => Promise<void>;
  onSessionExpired: () => void;
}

export default function AdminCmsShell({
  adminLabel,
  onLogout,
  onSessionExpired,
}: AdminCmsShellProps) {
  const [activeSection, setActiveSection] = useState<CmsSectionId>('prologue');
  const [draftData, setDraftData] = useState<PortfolioData>(() => getPortfolioData());
  const [isLoadingDraft, setIsLoadingDraft] = useState(true);
  const [isDirty, setIsDirty] = useState(false);
  const [hasBackup, setHasBackup] = useState(false);
  const [busyAction, setBusyAction] = useState<
    'draft' | 'publish' | 'discard' | 'restore' | null
  >(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isMediaDockOpen, setIsMediaDockOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<CmsToast | null>(null);

  const showToast = (next: CmsToast) => {
    setToast(next);
    window.setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    let active = true;
    fetchPortfolioDraftFromSupabase()
      .then((res) => {
        if (!active) return;
        if (res?.data) {
          setDraftData(res.data);
          setHasBackup(res.hasBackup);
        } else {
          setDraftData(getPortfolioData() || DEFAULT_PORTFOLIO_DATA);
        }
      })
      .finally(() => {
        if (active) setIsLoadingDraft(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  const handleDraftChange = (next: PortfolioData) => {
    setDraftData(next);
    setIsDirty(true);
  };

  const handleSaveDraft = async () => {
    setBusyAction('draft');
    const res = await savePortfolioDraft(draftData);
    setBusyAction(null);
    if (res.unauthorized) {
      onSessionExpired();
      return;
    }
    if (res.success) {
      if (res.data) setDraftData(res.data);
      setIsDirty(false);
      showToast({
        type: 'success',
        message: 'Draft Tersimpan',
        detail: res.message || 'Perubahan tersimpan di Draft tanpa mengubah website Live.',
      });
    } else {
      showToast({
        type: 'error',
        message: 'Gagal Menyimpan Draft',
        detail: res.error,
      });
    }
  };

  const handlePublish = async () => {
    if (
      !window.confirm(
        'Publikasikan Draft ini ke website Live sekarang? Versi Live sebelumnya akan otomatis dicadangkan ke backup.'
      )
    ) {
      return;
    }
    setBusyAction('publish');
    const res = await publishPortfolioData(draftData);
    setBusyAction(null);
    if (res.unauthorized) {
      onSessionExpired();
      return;
    }
    if (res.success) {
      if (res.data) setDraftData(res.data);
      setIsDirty(false);
      setHasBackup(true);
      showToast({
        type: 'success',
        message: 'Berhasil Dipublikasikan ke Live!',
        detail: res.message || 'Website publik telah diperbarui.',
      });
    } else {
      showToast({
        type: 'error',
        message: 'Gagal Publish ke Live',
        detail: res.error,
      });
    }
  };

  const handleDiscard = async () => {
    if (
      !window.confirm(
        'Buang seluruh perubahan Draft dan kembalikan editor sesuai data Live saat ini?'
      )
    ) {
      return;
    }
    setBusyAction('discard');
    const res = await discardPortfolioDraft();
    setBusyAction(null);
    if (res.unauthorized) {
      onSessionExpired();
      return;
    }
    if (res.success && res.data) {
      setDraftData(res.data);
      setIsDirty(false);
      showToast({
        type: 'warning',
        message: 'Draft Dibatalkan',
        detail: 'Editor dikembalikan sesuai data Live saat ini.',
      });
    } else {
      showToast({
        type: 'error',
        message: 'Gagal Membatalkan Draft',
        detail: res.error,
      });
    }
  };

  const handleRestoreBackup = async () => {
    if (
      !window.confirm(
        'Pulihkan website Live ke versi backup sebelum Publish terakhir? Perubahan Live terbaru akan digantikan oleh backup.'
      )
    ) {
      return;
    }
    setBusyAction('restore');
    const res = await restorePortfolioBackup();
    setBusyAction(null);
    if (res.unauthorized) {
      onSessionExpired();
      return;
    }
    if (res.success && res.data) {
      setDraftData(res.data);
      setIsDirty(false);
      showToast({
        type: 'success',
        message: 'Backup Live Dipulihkan',
        detail: res.message || 'Website Live dikembalikan ke versi backup sebelumnya.',
      });
    } else {
      showToast({
        type: 'error',
        message: 'Gagal Memulihkan Backup',
        detail: res.error,
      });
    }
  };

  const renderSection = () => {
    switch (activeSection) {
      case 'prologue':
        return <PrologueHeroEditor data={draftData} onChange={handleDraftChange} />;
      case 'about':
        return <AboutMeEditor data={draftData} onChange={handleDraftChange} />;
      case 'education':
        return <EducationCredentialsEditor data={draftData} onChange={handleDraftChange} />;
      case 'transition':
        return <TransitionEditor data={draftData} onChange={handleDraftChange} />;
      case 'experience':
        return <ExperienceEditor data={draftData} onChange={handleDraftChange} />;
      case 'projects':
        return <ProjectsEditor data={draftData} onChange={handleDraftChange} />;
      case 'awards':
        return <AwardsEditor data={draftData} onChange={handleDraftChange} />;
      case 'organizations':
        return <OrganizationsEditor data={draftData} onChange={handleDraftChange} />;
      case 'courses':
        return <CoursesEditor data={draftData} onChange={handleDraftChange} />;
      case 'hobbies':
        return <HobbiesEditor data={draftData} onChange={handleDraftChange} />;
      case 'contact':
        return <ContactFooterEditor data={draftData} onChange={handleDraftChange} />;
    }
  };

  const groups: Array<{ id: 'story' | 'career' | 'closing'; label: string }> = [
    { id: 'story', label: 'Prologue & Story' },
    { id: 'career', label: 'Experience, Works & Orgs' },
    { id: 'closing', label: 'Hobbies & Final Chapter' },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7F3] text-[#24201E] font-sans antialiased">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[90] max-w-sm rounded-2xl px-4 py-3 shadow-2xl border text-white ${
            toast.type === 'success'
              ? 'bg-[#293326] border-emerald-400/40'
              : toast.type === 'warning'
              ? 'bg-[#3B2B1C] border-amber-400/50'
              : 'bg-[#4A1C28] border-rose-400/50'
          }`}
        >
          <p className="text-xs font-bold">{toast.message}</p>
          {toast.detail && <p className="text-[11px] text-white/80 mt-0.5">{toast.detail}</p>}
        </div>
      )}

      {/* Global Action Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#CAD7C5] px-4 lg:px-6 py-3 shadow-2xs">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="lg:hidden px-2.5 py-1.5 rounded-lg border border-[#CAD7C5] text-xs font-semibold text-[#2E3A2B] cursor-pointer"
            >
              ☰ Menu
            </button>
            <div className="w-8 h-8 rounded-xl bg-[#465442] text-[#F8F5EF] flex items-center justify-center font-serif font-bold text-sm">
              C
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-base sm:text-lg font-bold text-[#24201E]">
                  Garden of Stories CMS
                </h1>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    isDirty
                      ? 'bg-amber-50 text-amber-800 border-amber-300'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  }`}
                >
                  {isDirty ? '● Belum Disimpan' : '● Draft Tersinkron'}
                </span>
              </div>
              <p className="text-[11px] text-[#667761] hidden sm:block">
                {adminLabel || 'Studio Admin'} · Draft terisolasi dari Live sampai Anda klik Publish
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleSaveDraft}
              className="px-3.5 py-2 rounded-xl bg-[#465442] hover:bg-[#354132] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer transition-colors"
            >
              {busyAction === 'draft' ? 'Menyimpan...' : 'Save Draft'}
            </button>

            <button
              type="button"
              onClick={() => setIsMediaDockOpen((v) => !v)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                isMediaDockOpen
                  ? 'border-[#873F50] bg-[#FDF6F7] text-[#873F50]'
                  : 'border-[#CAD7C5] bg-white hover:bg-[#EEF3EC] text-[#2E3A2B]'
              }`}
            >
              {isMediaDockOpen ? 'Tutup Media Dock' : 'Media Library'}
            </button>

            <button
              type="button"
              onClick={() => setIsPreviewOpen(true)}
              className="px-3.5 py-2 rounded-xl border border-[#CAD7C5] bg-white hover:bg-[#EEF3EC] text-[#2E3A2B] text-xs font-semibold cursor-pointer"
            >
              Preview Draft
            </button>

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleDiscard}
              className="px-3 py-2 rounded-xl border border-[#CAD7C5] bg-white hover:bg-rose-50 hover:text-rose-800 hover:border-rose-200 disabled:opacity-50 text-xs font-semibold text-[#667761] cursor-pointer"
            >
              {busyAction === 'discard' ? 'Membatalkan...' : 'Discard Draft'}
            </button>

            {hasBackup && (
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={handleRestoreBackup}
                className="px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 disabled:opacity-50 text-amber-900 text-xs font-semibold cursor-pointer"
              >
                {busyAction === 'restore' ? 'Memulihkan...' : 'Restore Backup'}
              </button>
            )}

            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handlePublish}
              className="px-4 py-2 rounded-xl bg-[#873F50] hover:bg-[#6D2E3D] disabled:opacity-50 text-white text-xs font-bold shadow-xs cursor-pointer transition-colors"
            >
              {busyAction === 'publish' ? 'Mempublikasikan...' : 'Publish to Live'}
            </button>

            <Link
              href="/"
              target="_blank"
              className="px-3 py-2 rounded-xl border border-[#CAD7C5] text-xs font-semibold text-[#465442] hover:bg-[#EEF3EC]"
            >
              Live ↗
            </Link>

            <button
              type="button"
              onClick={onLogout}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace: Section Sidebar + Content Editor + Optional Media Dock */}
      <div
        className={`max-w-[1600px] mx-auto grid grid-cols-1 gap-6 px-4 lg:px-6 py-6 items-start ${
          isMediaDockOpen
            ? 'lg:grid-cols-[260px_1fr_340px]'
            : 'lg:grid-cols-[280px_1fr]'
        }`}
      >
        {/* Section Sidebar */}
        <aside
          className={`${
            mobileNavOpen ? 'block' : 'hidden'
          } lg:block lg:sticky lg:top-20 rounded-2xl border border-[#CAD7C5] bg-white p-3.5 space-y-4 shadow-2xs`}
        >
          {groups.map((group) => (
            <div key={group.id} className="space-y-1">
              <p className="px-2.5 text-[10px] font-mono uppercase tracking-wider text-[#667761]">
                {group.label}
              </p>
              {CMS_SECTIONS.filter((s) => s.group === group.id).map((sec) => {
                const active = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setActiveSection(sec.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-xl transition-all cursor-pointer ${
                      active
                        ? 'bg-[#465442] text-white shadow-xs'
                        : 'hover:bg-[#EEF3EC] text-[#24201E]'
                    }`}
                  >
                    <p className="text-xs font-semibold leading-tight">{sec.label}</p>
                    <p
                      className={`text-[10px] mt-0.5 truncate ${
                        active ? 'text-white/75' : 'text-[#667761]'
                      }`}
                    >
                      {sec.shortDesc}
                    </p>
                  </button>
                );
              })}
            </div>
          ))}
        </aside>

        {/* Content Editor Area */}
        <main className="min-w-0">
          {isLoadingDraft ? (
            <div className="rounded-2xl border border-[#CAD7C5] bg-white p-12 text-center text-sm text-[#667761]">
              Memuat data Draft dari Supabase...
            </div>
          ) : (
            renderSection()
          )}
        </main>

        {/* Dockable Media Library Panel for Drag-and-Drop to Any Slot */}
        {isMediaDockOpen && (
          <aside className="lg:sticky lg:top-20 rounded-2xl border border-[#CAD7C5] bg-white p-4 space-y-3 shadow-2xs">
            <div className="flex items-center justify-between border-b border-[#CAD7C5]/70 pb-2">
              <div>
                <h2 className="font-serif text-base font-bold text-[#24201E]">Media Library</h2>
                <p className="text-[10px] text-[#667761]">
                  Drag kartu foto ke slot gambar di sebelah kiri
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMediaDockOpen(false)}
                className="text-xs text-[#667761] hover:text-[#24201E] cursor-pointer"
              >
                ✕
              </button>
            </div>
            <MediaLibraryBrowser compact />
          </aside>
        )}
      </div>

      {/* Draft Preview Overlay using exact FilmPortfolioView */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-[100] bg-black/80 flex flex-col">
          <div className="bg-[#293326] text-white px-5 py-3 flex items-center justify-between border-b border-white/15 shrink-0">
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-0.5 rounded-full bg-[#873F50] text-[10px] font-mono uppercase tracking-wider">
                Draft Preview
              </span>
              <span className="text-xs text-white/80">
                Pratinjau langsung menggunakan komponen website publik (`FilmPortfolioView`)
              </span>
            </div>
            <div className="flex items-center gap-2">
              {!isDirty && (
                <Link
                  href="/admin/preview"
                  target="_blank"
                  className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold"
                >
                  Buka di Tab Baru ↗
                </Link>
              )}
              <button
                type="button"
                onClick={() => setIsPreviewOpen(false)}
                className="px-4 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold cursor-pointer"
              >
                ✕ Tutup Preview
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            <FilmPortfolioView initialData={draftData} isPreview />
          </div>
        </div>
      )}
    </div>
  );
}
