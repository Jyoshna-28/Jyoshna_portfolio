import React from 'react';
import { BookOpen, FlaskConical, Hammer, Home, Mail, Trophy } from 'lucide-react';
import { BUILDING_CONFIGS, SectionId } from '../data/portfolioData';

interface BuildingSignsOverlayProps {
  selectedSection: SectionId | null;
  onSelectSection: (id: SectionId) => void;
  showLabels: boolean;
  signRefs: React.MutableRefObject<Record<SectionId, HTMLButtonElement | null>>;
}

function renderBuildingIcon(id: SectionId) {
  const cls = 'w-3.5 h-3.5 shrink-0';
  switch (id) {
    case 'about':
      return <Home className={`${cls} text-pink-300`} />;
    case 'education':
      return <BookOpen className={`${cls} text-amber-300`} />;
    case 'projects':
      return <FlaskConical className={`${cls} text-sky-300`} />;
    case 'skills':
      return <Hammer className={`${cls} text-orange-300`} />;
    case 'achievements':
      return <Trophy className={`${cls} text-yellow-300`} />;
    case 'contact':
      return <Mail className={`${cls} text-rose-300`} />;
  }
}

export const BuildingSignsOverlay: React.FC<BuildingSignsOverlayProps> = ({
  selectedSection,
  onSelectSection,
  showLabels,
  signRefs,
}) => {
  return (
    <div
      aria-hidden={!showLabels}
      className={`absolute inset-0 z-10 overflow-hidden pointer-events-none transition-opacity duration-200 ${
        showLabels ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {BUILDING_CONFIGS.map((cfg) => {
        const isSelected = selectedSection === cfg.id;
        return (
          <button
            key={cfg.id}
            ref={(el) => {
              signRefs.current[cfg.id] = el;
            }}
            type="button"
            tabIndex={showLabels ? 0 : -1}
            onClick={(e) => {
              e.stopPropagation();
              onSelectSection(cfg.id);
            }}
            style={{
              left: 0,
              top: 0,
              visibility: 'hidden',
              borderColor: isSelected ? cfg.accentHex : 'rgba(255, 224, 240, 0.35)',
              boxShadow: isSelected
                ? `0 0 18px ${cfg.accentHex}66, 0 6px 14px rgba(15, 8, 28, 0.65)`
                : '0 6px 14px rgba(15, 8, 28, 0.6)',
              willChange: 'transform',
            }}
            className={`absolute flex items-center gap-1.5 px-2.5 py-1 rounded-md border-2 bg-[#2d1c3e]/95 text-white font-pixel text-xs sm:text-[13px] tracking-wide whitespace-nowrap select-none cursor-pointer transition-[border-color,box-shadow] duration-150 hover:border-pink-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
              showLabels ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <span className="flex items-center justify-center w-5 h-5 rounded bg-white/10">
              {renderBuildingIcon(cfg.id)}
            </span>
            <span>{cfg.label}</span>
          </button>
        );
      })}
    </div>
  );
};
