'use client';

import React, { useState, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  getPortfolioData,
  fetchPortfolioDataFromSupabase,
  subscribeToPortfolioUpdates,
  PortfolioData,
} from '@/lib/portfolio-store';
import { Language } from '@/lib/translations';
import Navbar from '@/components/portfolio/Navbar';
import HeroSection from '@/components/portfolio/HeroSection';
import ProjectsSection from '@/components/portfolio/ProjectsSection';
import JourneySection from '@/components/portfolio/JourneySection';
import EducationCertsSection from '@/components/portfolio/EducationCertsSection';
import CoursesSection from '@/components/portfolio/CoursesSection';
import SocialMediaSection from '@/components/portfolio/SocialMediaSection';
import BeyondWorkSection from '@/components/portfolio/BeyondWorkSection';
import ContactFooterSection from '@/components/portfolio/ContactFooterSection';
import DetailModal from '@/components/portfolio/DetailModal';
import { BotanicalDivider } from '@/components/portfolio/BotanicalOrnaments';
import { ModalPayload, OpenModalFn } from '@/components/portfolio/types';

export default function Home() {
  const [lang, setLang] = useState<Language>('id');
  const [portfolioData, setPortfolioData] = useState<PortfolioData>(() => getPortfolioData());
  const [activeModalPhoto, setActiveModalPhoto] = useState(0);
  const [modalData, setModalData] = useState<ModalPayload>({
    isOpen: false,
    title: '',
    category: '',
    description: '',
    images: [],
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('portfolio_lang') as Language;
      if (savedLang === 'id' || savedLang === 'en') {
        setLang(savedLang);
        document.documentElement.lang = savedLang;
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
    fetchPortfolioDataFromSupabase().then((remoteData) => {
      if (remoteData) {
        setPortfolioData(remoteData);
      }
    });
    const unsubscribe = subscribeToPortfolioUpdates((newData) => {
      setPortfolioData(newData);
    });
    return () => unsubscribe();
  }, []);

  const openModal: OpenModalFn = (
    title,
    category,
    description,
    images,
    link,
    linkLabel,
    videoLink,
    videoLinkLabel,
    newsLink,
    newsLinkLabel,
    newsPublisher,
    newsThumbnail,
    extra
  ) => {
    setActiveModalPhoto(0);
    setModalData({
      isOpen: true,
      title,
      category,
      description,
      images: images && images.length > 0 ? images : ['/11.png'],
      link,
      linkLabel,
      videoLink,
      videoLinkLabel,
      newsLink,
      newsLinkLabel,
      newsPublisher,
      newsThumbnail,
      role: extra?.role,
      period: extra?.period,
      challenge: extra?.challenge,
      strategy: extra?.strategy,
      results: extra?.results,
      caseStudySlug: extra?.caseStudySlug,
    });
  };

  const closeModal = () => {
    setModalData((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-ivory-editorial text-[#24201E] font-sans antialiased relative">
        <div className="paper-texture-overlay" aria-hidden="true" />

        <Navbar lang={lang} onSetLang={handleSetLang} />

        <main>
          {/* A. Hero */}
          <HeroSection lang={lang} portfolioData={portfolioData} />

          {/* B. Selected Works (Visual-First Gallery) */}
          <BotanicalDivider label="Selected Works" />
          <ProjectsSection
            lang={lang}
            portfolioData={portfolioData}
            onOpenModal={openModal}
          />

          {/* C. Experience & Leadership (Interactive Carousel + Awards) */}
          <BotanicalDivider label="Experience & Leadership" />
          <JourneySection
            lang={lang}
            portfolioData={portfolioData}
            onOpenModal={openModal}
          />

          {/* D. Education & Core Credentials (D4 SIB, GPA 3.73, TOEIC 775, BNSP) */}
          <BotanicalDivider label="Education & Credentials" />
          <EducationCertsSection
            lang={lang}
            portfolioData={portfolioData}
            onOpenModal={openModal}
          />

          {/* E. Courses & Professional Development */}
          <CoursesSection
            lang={lang}
            portfolioData={portfolioData}
            onOpenModal={openModal}
          />

          {/* F. Social Media & Digital Projects */}
          <BotanicalDivider label="Social Media & Digital" />
          <SocialMediaSection lang={lang} portfolioData={portfolioData} />

          {/* G. Beyond Work */}
          <BotanicalDivider label="Beyond Work" />
          <BeyondWorkSection lang={lang} portfolioData={portfolioData} />
        </main>

        {/* H. Contact */}
        <ContactFooterSection lang={lang} portfolioData={portfolioData} />

        <DetailModal
          modalData={modalData}
          activePhoto={activeModalPhoto}
          setActivePhoto={setActiveModalPhoto}
          onClose={closeModal}
          lang={lang}
        />
      </div>
    </MotionConfig>
  );
}
