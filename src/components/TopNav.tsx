import React, { useEffect, useRef, useState } from 'react';
import { Download, Home, Menu, Music, VolumeX, X } from 'lucide-react';
import { PORTFOLIO_DATA, SectionId } from '../data/portfolioData';
import { PixelAvatar } from './PixelAvatar';

interface TopNavProps {
  activeSection: SectionId | null;
  onSelectHome: () => void;
  onSelectSection: (section: SectionId) => void;
}

const NAV_ITEMS: { id: SectionId | 'home'; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeSection,
  onSelectHome,
  onSelectSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);

  // Soothing pentatonic ambient music generator using Web Audio API (zero external audio asset dependencies)
  const toggleMusic = () => {
    if (musicPlaying) {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      setMusicPlaying(false);
    } else {
      try {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;

        // Pentatonic scale frequencies in Hz (C major / A minor pentatonic: C4, D4, E4, G4, A4, C5, E5)
        const notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 659.25];

        const playTone = () => {
          if (ctx.state !== 'running') return;
          const freq = notes[Math.floor(Math.random() * notes.length)];
          const now = ctx.currentTime;

          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = Math.random() > 0.4 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(freq, now);

          // Gentle bell-like envelope
          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.exponentialRampToValueAtTime(0.045, now + 0.35);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now);
          osc.stop(now + 3.4);
        };

        // Play initial chord note
        playTone();
        // Schedule ambient notes every 1800ms
        intervalRef.current = window.setInterval(playTone, 1800);
        setMusicPlaying(true);
      } catch {
        setMusicPlaying(false);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const handleNavClick = (id: SectionId | 'home') => {
    setMobileMenuOpen(false);
    if (id === 'home') {
      onSelectHome();
    } else {
      onSelectSection(id);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-30 pointer-events-auto">
      <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 bg-[#20163b]/88 border-b border-white/12">
        {/* Brand Block */}
        <button
          type="button"
          onClick={onSelectHome}
          className="flex items-center gap-3 text-left shrink-0 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 rounded"
        >
          <PixelAvatar />
          <div className="leading-tight">
            <span className="block font-pixel text-base sm:text-lg font-bold tracking-wide text-white group-hover:text-pink-200 transition-colors whitespace-nowrap">
              {PORTFOLIO_DATA.worldTitle}
            </span>
            <span className="block text-[11px] text-purple-200/80 whitespace-nowrap">
              {PORTFOLIO_DATA.worldSubtitle}
            </span>
          </div>
        </button>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-2 xl:gap-4"
        >
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.id === 'home' ? activeSection === null : activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                  isActive
                    ? 'bg-pink-500/20 border border-pink-300/60 text-white'
                    : 'border border-transparent text-purple-100/85 hover:text-white hover:bg-white/8'
                }`}
              >
                {item.id === 'home' && <Home className="w-3.5 h-3.5 text-pink-300" />}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Ambient Music Toggle & Resume Download */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={musicPlaying ? 'Mute ambient background music' : 'Play soothing ambient background music'}
            title={musicPlaying ? 'Mute Ambient Music' : 'Play Ambient Music'}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              musicPlaying
                ? 'bg-pink-500/25 border-pink-300 text-white shadow-[0_0_12px_rgba(244,114,182,0.35)]'
                : 'border-white/20 bg-[#352352]/90 hover:bg-[#463069] text-purple-100'
            }`}
          >
            {musicPlaying ? (
              <>
                <Music className="w-4 h-4 text-pink-300 animate-pulse" />
                <span className="hidden sm:inline">Music: On</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-purple-300" />
                <span className="hidden sm:inline">Music: Off</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Resume PDF asset is not supplied yet"
            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-white/25 bg-[#3e295c]/80 text-white/60 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-not-allowed opacity-75"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Download Resume</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 rounded-lg border border-white/20 bg-[#352352] text-white hover:bg-[#463069] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#22163f]/96 border-b border-white/15 px-4 py-3 flex flex-col gap-1.5">
          <div className="grid grid-cols-2 gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.id === 'home' ? activeSection === null : activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium text-left transition-colors cursor-pointer flex items-center gap-2 ${
                    isActive
                      ? 'bg-pink-500/25 border border-pink-300/60 text-white'
                      : 'bg-white/5 border border-white/10 text-purple-100 hover:bg-white/10'
                  }`}
                >
                  {item.id === 'home' && <Home className="w-3.5 h-3.5 text-pink-300" />}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            disabled
            aria-disabled="true"
            title="Resume PDF asset is not supplied yet"
            className="mt-1 w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg border border-white/20 bg-[#3e295c]/70 text-white/55 text-xs font-medium cursor-not-allowed"
          >
            <Download className="w-4 h-4" />
            <span>Download Resume (PDF pending)</span>
          </button>
        </div>
      )}
    </header>
  );
};
