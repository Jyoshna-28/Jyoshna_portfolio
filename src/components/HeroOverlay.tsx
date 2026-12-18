import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Github,
  GraduationCap,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  RotateCcw,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';

interface HeroOverlayProps {
  onExploreWorld: () => void;
  onOpenRecruiterMode: () => void;
  onResetCamera: () => void;
  showLabels: boolean;
  onToggleLabels: () => void;
}

export const HeroOverlay: React.FC<HeroOverlayProps> = ({
  onExploreWorld,
  onOpenRecruiterMode,
  onResetCamera,
  showLabels,
  onToggleLabels,
}) => {
  const [mobileBioCollapsed, setMobileBioCollapsed] = useState(true);

  return (
    <>
      {/* Left Hero Column (Desktop full stack, Mobile compact collapsible top card) */}
      <aside className="fixed z-20 pointer-events-auto top-20 left-4 right-4 lg:right-auto lg:left-8 lg:top-24 lg:w-[340px] xl:w-[375px]">
        {/* Mobile Compact Header Bar */}
        <div className="lg:hidden bg-[#22163f]/90 border border-white/15 rounded-xl p-3.5 shadow-lg pointer-events-auto">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs text-pink-200/90 font-medium">Hi, I&apos;m</p>
              <h1 className="font-pixel text-2xl font-bold leading-tight text-[#ffd7eb]">
                {PORTFOLIO_DATA.name}
              </h1>
              <p className="text-xs font-medium text-purple-100 mt-0.5">
                {PORTFOLIO_DATA.headline}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMobileBioCollapsed((v) => !v)}
              aria-label={mobileBioCollapsed ? 'Expand profile summary' : 'Collapse profile summary'}
              className="p-2 rounded-lg bg-white/10 text-white hover:bg-white/15 cursor-pointer shrink-0"
            >
              {mobileBioCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>

          {!mobileBioCollapsed && (
            <div className="mt-3 pt-3 border-t border-white/12 space-y-3">
              <p className="text-xs leading-relaxed text-purple-100/90">
                {PORTFOLIO_DATA.about}
              </p>
              <div className="parchment-card rounded-lg p-2.5 text-xs space-y-1">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-3.5 h-3.5 shrink-0 text-[#7a4b2a]" />
                  <span className="font-mono-num font-semibold">CGPA : {PORTFOLIO_DATA.summaryStats.cgpa}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 shrink-0 text-[#7a4b2a]" />
                  <span className="font-mono-num font-semibold">Projects : {PORTFOLIO_DATA.summaryStats.projectsCount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-3.5 h-3.5 shrink-0 text-[#7a4b2a]" />
                  <span className="font-mono-num font-semibold">Certifications : {PORTFOLIO_DATA.summaryStats.certificationsCount}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-[#7a4b2a]" />
                  <span>{PORTFOLIO_DATA.location}</span>
                </div>
              </div>
            </div>
          )}

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={onExploreWorld}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#f472b6] hover:bg-[#ec5ca7] text-[#27112e] font-semibold text-xs transition-colors cursor-pointer"
            >
              <span>Explore My World</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onOpenRecruiterMode}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-white/25 bg-[#362254]/90 hover:bg-[#452c69] text-white font-medium text-xs transition-colors cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5 text-pink-200" />
              <span>Recruiter Mode</span>
            </button>
          </div>
        </div>

        {/* Desktop Left Hero Stack (matching locked reference) */}
        <div className="hidden lg:flex flex-col gap-5 pointer-events-auto">
          <div>
            <p className="text-base font-medium text-purple-100/95 mb-1">Hi, I&apos;m</p>
            <h1
              className="font-pixel text-[40px] xl:text-[46px] font-bold leading-[1.03] tracking-tight text-[#ffd5ea]"
              style={{
                textShadow: '0 4px 0 #3f224f, 0 8px 22px rgba(18, 9, 34, 0.7)',
              }}
            >
              Penugonda
              <br />
              Jyoshna
            </h1>
            <p className="mt-2.5 text-lg font-medium text-white/95">
              {PORTFOLIO_DATA.headline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-purple-100/90 max-w-[340px]">
              {PORTFOLIO_DATA.about}
            </p>
          </div>

          {/* Primary & Secondary Action Buttons */}
          <div className="flex flex-col gap-2.5 max-w-[260px]">
            <button
              type="button"
              onClick={onExploreWorld}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#f472b6] hover:bg-[#f785c0] active:translate-y-[1px] text-[#281230] font-semibold text-sm shadow-[0_6px_18px_rgba(244,114,182,0.35)] transition-all cursor-pointer whitespace-nowrap"
            >
              <span>Explore My World</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenRecruiterMode}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-white/25 bg-[#33214f]/90 hover:bg-[#432c66] text-white font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <Briefcase className="w-4 h-4 text-pink-200" />
              <span>Recruiter Mode</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Bottom-Left Parchment Summary Card (Desktop) */}
      <div className="hidden lg:block fixed bottom-6 left-8 z-20 w-[305px] pointer-events-auto">
        <div className="parchment-card rounded-lg px-4 py-3.5 text-sm space-y-2">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-4 h-4 shrink-0 text-[#704425]" />
            <span className="font-semibold font-mono-num">
              CGPA : {PORTFOLIO_DATA.summaryStats.cgpa}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Layers className="w-4 h-4 shrink-0 text-[#704425]" />
            <span className="font-semibold font-mono-num">
              Projects : {PORTFOLIO_DATA.summaryStats.projectsCount}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Award className="w-4 h-4 shrink-0 text-[#704425]" />
            <span className="font-semibold font-mono-num">
              Certifications : {PORTFOLIO_DATA.summaryStats.certificationsCount}
            </span>
          </div>
          <div className="flex items-center gap-2.5 pt-0.5 border-t border-[#8a5e3b]/25 text-xs font-medium text-[#52321c]">
            <MapPin className="w-4 h-4 shrink-0 text-[#704425]" />
            <span>{PORTFOLIO_DATA.location}</span>
          </div>
        </div>
      </div>

      {/* Bottom-Right Camera Controls + Social Links */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-8 z-20 flex flex-wrap items-center justify-end gap-2 pointer-events-auto">
        <div className="flex items-center gap-1.5 bg-[#241840]/92 border border-white/15 rounded-lg p-1">
          <button
            type="button"
            onClick={onResetCamera}
            title="Reset camera view"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-purple-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-pink-300" />
            <span className="hidden sm:inline">Reset View</span>
          </button>
          <button
            type="button"
            onClick={onToggleLabels}
            title={showLabels ? 'Hide building signs' : 'Show building signs'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-purple-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
          >
            {showLabels ? (
              <EyeOff className="w-3.5 h-3.5 text-pink-300" />
            ) : (
              <Eye className="w-3.5 h-3.5 text-pink-300" />
            )}
            <span className="hidden md:inline">{showLabels ? 'Hide Signs' : 'Show Signs'}</span>
          </button>
        </div>

        {/* Social Links */}
        <div className="flex items-center gap-2">
          <a
            href={PORTFOLIO_DATA.contact.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile"
            title="LinkedIn"
            className="w-10 h-10 rounded-lg border border-white/20 bg-[#2a1d48]/92 hover:bg-[#3f2b69] hover:border-pink-300/60 flex items-center justify-center text-white transition-colors"
          >
            <Linkedin className="w-4 h-4" />
          </a>
          <a
            href={PORTFOLIO_DATA.contact.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            title="GitHub"
            className="w-10 h-10 rounded-lg border border-white/20 bg-[#2a1d48]/92 hover:bg-[#3f2b69] hover:border-pink-300/60 flex items-center justify-center text-white transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>
          <a
            href={`mailto:${PORTFOLIO_DATA.contact.email}`}
            aria-label="Send email"
            title={PORTFOLIO_DATA.contact.email}
            className="w-10 h-10 rounded-lg border border-white/20 bg-[#2a1d48]/92 hover:bg-[#3f2b69] hover:border-pink-300/60 flex items-center justify-center text-white transition-colors"
          >
            <Mail className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Subtle Bottom-Right Orbit Hint above controls */}
      <div className="hidden lg:flex fixed bottom-[76px] right-8 z-10 pointer-events-none">
        <p className="px-3 py-1.5 rounded-md bg-[#20163b]/84 border border-white/12 text-xs text-purple-100/85 whitespace-nowrap">
          Click any building to walk inside · Drag to orbit · Scroll to zoom
        </p>
      </div>
    </>
  );
};
