'use client';

import React, { useState, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  DEFAULT_PORTFOLIO_DATA,
  fetchPortfolioDataFromSupabase,
  subscribeToPortfolioUpdates,
  PortfolioData,
} from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import ShutterRollPortfolio from '@/components/film-preview/ShutterRollPortfolio';
import EducationCredentialsBlock from '@/components/film-preview/EducationCredentialsBlock';
import EditorialParallaxTransition from '@/components/film-preview/EditorialParallaxTransition';
import WorkExperienceSection from '@/components/film-preview/WorkExperienceSection';
import ProjectsFolderSection from '@/components/film-preview/ProjectsFolderSection';
import AwardsAchievementsSection from '@/components/film-preview/AwardsAchievementsSection';
import OrganizationalExperienceSection from '@/components/film-preview/OrganizationalExperienceSection';
import HobbiesCreativitySection from '@/components/film-preview/HobbiesCreativitySection';
import FilmContactFooter from '@/components/film-preview/FilmContactFooter';
import PersistentFilmBackground from '@/components/film-preview/PersistentFilmBackground';
import RippleWaveCursor from '@/components/ui/ripple-wave-cursor';
import GlobalImageViewer, {
  type OpenImageViewerFn,
} from '@/components/film-preview/GlobalImageViewer';

export interface FilmPortfolioViewProps {
  initialData?: PortfolioData;
  isPreview?: boolean;
}

export default function FilmPortfolioView({
  initialData,
  isPreview = false,
}: FilmPortfolioViewProps = {}) {
  const [lang, setLang] = useState<Language>('id');
  const [portfolioData, setPortfolioData] = useState<PortfolioData>(
    () => initialData || DEFAULT_PORTFOLIO_DATA
  );
  const activeData = isPreview && initialData ? initialData : portfolioData;
  const [viewerState, setViewerState] = useState<{
    isOpen: boolean;
    title: string;
    images: string[];
  }>({
    isOpen: false,
    title: '',
    images: [],
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('portfolio_lang') as Language;
      if (savedLang === 'id' || savedLang === 'en') {
        const id = window.setTimeout(() => {
          setLang(savedLang);
          document.documentElement.lang = savedLang;
        }, 0);
        return () => window.clearTimeout(id);
      }
    }
  }, []);

  const handleSetLang = (newLang: Language) => {
    setLang(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('portfolio_lang', newLang);
      document.documentElement.lang = newLang;
    }
  };

  useEffect(() => {
    if (isPreview) return;
    fetchPortfolioDataFromSupabase().then((remoteData) => {
      if (remoteData) {
        setPortfolioData(remoteData);
      }
    });
    const unsubscribe = subscribeToPortfolioUpdates((newData) => {
      setPortfolioData(newData);
    });
    return () => unsubscribe();
  }, [isPreview]);

  const openImageViewer: OpenImageViewerFn = (title, images) => {
    const clean = images.filter(Boolean);
    if (clean.length === 0) return;
    setViewerState({
      isOpen: true,
      title,
      images: clean,
    });
  };

  const closeImageViewer = () => {
    setViewerState((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#465442] text-[#F8F5EF] font-sans antialiased">
        <PersistentFilmBackground />
        <RippleWaveCursor />
        <div className="relative z-10">
          {/* 1. Tabletop Hero -> Single-Image Portrait Zoom -> Desktop 3-Zone About Me */}
          <ShutterRollPortfolio
            lang={lang}
            onSetLang={handleSetLang}
            portfolioData={activeData}
            onOpenImageViewer={openImageViewer}
          />

          {/* 2. Mobile About Me & Education (Vertical sequence on < 1024px) */}
          <EducationCredentialsBlock
            lang={lang}
            portfolioData={activeData}
            onOpenImageViewer={openImageViewer}
          />

          {/* Transition 01 — Editorial Parallax: About Me -> Work Experience */}
          <EditorialParallaxTransition lang={lang} portfolioData={activeData} />

          {/* 3. Work Experience (Journal Spread Carousel) */}
          <WorkExperienceSection
            lang={lang}
            portfolioData={activeData}
            onOpenImageViewer={openImageViewer}
          />

          {/* 4. Selected Projects (Halo Reel Orbit Gallery) */}
          <ProjectsFolderSection
            lang={lang}
            portfolioData={activeData}
            onOpenImageViewer={openImageViewer}
          />

          {/* 5. Awards & Achievements (Continuous Tilted 3D Horizontal Exhibition) */}
          <AwardsAchievementsSection
            lang={lang}
            portfolioData={activeData}
          />

          {/* 6. Organizational Experience (Frosted Folder Lookbook) */}
          <OrganizationalExperienceSection
            lang={lang}
            portfolioData={activeData}
          />

          {/* 7. Hobbies & Creativity */}
          <HobbiesCreativitySection
            lang={lang}
            portfolioData={activeData}
            onOpenImageViewer={openImageViewer}
          />

          {/* 8. Final Section — Connect With Me */}
          <FilmContactFooter lang={lang} portfolioData={activeData} />
        </div>

        <GlobalImageViewer
          isOpen={viewerState.isOpen}
          title={viewerState.title}
          images={viewerState.images}
          onClose={closeImageViewer}
        />
      </div>
    </MotionConfig>
  );
}
