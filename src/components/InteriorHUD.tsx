import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  Copy,
  DoorOpen,
  ExternalLink,
  Flame,
  FlaskConical,
  Github,
  GraduationCap,
  Hammer,
  Linkedin,
  Mail,
  MapPin,
  RotateCcw,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { BUILDING_MAP, PORTFOLIO_DATA, SectionId } from '../data/portfolioData';
import { getInteriorMeta } from '../three/interiors/InteriorScene';
import { PixelAvatar } from './PixelAvatar';

interface InteriorHUDProps {
  section: SectionId;
  selectedHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
  onResetRoomCamera: () => void;
  onExit: () => void;
  tagRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
}

export const InteriorHUD: React.FC<InteriorHUDProps> = ({
  section,
  selectedHotspotId,
  onSelectHotspot,
  onResetRoomCamera,
  onExit,
  tagRefs,
}) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const config = BUILDING_MAP[section];
  const meta = getInteriorMeta(section);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.contact.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <>
      {/* 3D Projected Interactive Object Labels + Exit Door Sign */}
      <div className="fixed inset-0 z-10 overflow-hidden pointer-events-none">
        {meta.hotspots.map((hs) => {
          const isSelected = selectedHotspotId === hs.id;
          return (
            <button
              key={hs.id}
              ref={(el) => {
                tagRefs.current[hs.id] = el;
              }}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectHotspot(hs.id);
              }}
              style={{
                left: 0,
                top: 0,
                visibility: 'hidden',
                borderColor: isSelected ? hs.accentHex : 'rgba(255, 255, 255, 0.3)',
                willChange: 'transform',
              }}
              className={`absolute pointer-events-auto px-2.5 py-1 rounded-md border-2 text-xs font-pixel tracking-wide whitespace-nowrap cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-[#3c2359]/96 text-white shadow-lg'
                  : 'bg-[#22163b]/90 text-purple-100 hover:bg-[#352359] hover:text-white'
              }`}
            >
              {hs.label}
            </button>
          );
        })}

        <button
          ref={(el) => {
            tagRefs.current['__exit__'] = el;
          }}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onExit();
          }}
          style={{ left: 0, top: 0, visibility: 'hidden', willChange: 'transform' }}
          className="absolute pointer-events-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border-2 border-amber-300/75 bg-[#382218]/94 hover:bg-[#4e2f21] text-amber-100 font-pixel text-xs whitespace-nowrap cursor-pointer shadow-md"
        >
          <DoorOpen className="w-3.5 h-3.5 text-amber-300" />
          <span>Exit to Island</span>
        </button>
      </div>

      {/* Top Interior Context Bar + Back to Island Control */}
      <div className="fixed top-20 left-4 right-4 sm:left-8 sm:right-8 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-xl border border-white/15 bg-[#201538]/92 text-white shadow-lg">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f472b6] hover:bg-[#f785c0] text-[#281230] font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Island</span>
          </button>
          <div className="leading-tight">
            <h2 className="font-pixel text-base sm:text-lg font-bold text-white">
              {config.buildingName}
            </h2>
            <p className="text-[11px] text-purple-200/85">
              {config.label} · Click objects inside to explore
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onResetRoomCamera}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/18 bg-[#201538]/92 hover:bg-[#312154] text-xs font-medium text-purple-100 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-pink-300" />
          <span>Room Overview</span>
        </button>
      </div>

      {/* Bottom Quick Object Selector Strip */}
      <div className="fixed bottom-4 left-4 right-4 z-20 flex justify-center pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl border border-white/15 bg-[#1e1435]/94 shadow-lg max-w-full">
          {meta.hotspots.map((hs) => {
            const active = selectedHotspotId === hs.id;
            return (
              <button
                key={hs.id}
                type="button"
                onClick={() => onSelectHotspot(active ? null : hs.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-pink-500/25 border border-pink-300/60 text-white'
                    : 'bg-white/6 border border-transparent text-purple-100/85 hover:bg-white/12 hover:text-white'
                }`}
              >
                {hs.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contextual Inspection Card — Tailored per Inspected Object */}
      {selectedHotspotId && (
        <div
          role="region"
          aria-label="Object inspection details"
          className="fixed z-30 bottom-20 left-4 right-4 sm:left-auto sm:right-8 sm:top-36 sm:bottom-auto sm:w-[390px] max-h-[58vh] overflow-y-auto custom-scroll rounded-xl border-2 border-white/20 bg-[#22163b]/96 text-white shadow-2xl pointer-events-auto p-5"
        >
          <div className="flex items-start justify-between gap-2 pb-3 mb-3 border-b border-white/12">
            <p className="font-pixel text-base font-bold text-pink-200">
              {meta.hotspots.find((h) => h.id === selectedHotspotId)?.label}
            </p>
            <button
              type="button"
              onClick={() => onSelectHotspot(null)}
              aria-label="Close object card"
              className="p-1.5 rounded-md text-purple-200 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* ABOUT ME OBJECTS */}
          {section === 'about' && selectedHotspotId === 'portrait' && (
            <div className="space-y-3 text-sm">
              <div className="parchment-card rounded-lg p-3.5 flex items-center gap-3">
                <PixelAvatar className="w-12 h-12" />
                <div>
                  <p className="font-pixel text-base font-bold text-[#3d2414]">
                    {PORTFOLIO_DATA.name}
                  </p>
                  <p className="text-xs font-semibold text-[#6e4226]">
                    {PORTFOLIO_DATA.headline}
                  </p>
                  <p className="text-xs text-[#54341e] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span>{PORTFOLIO_DATA.location}</span>
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-[#2e1f4f] p-2.5">
                  <p className="text-[11px] text-purple-200/75">CGPA</p>
                  <p className="font-mono-num font-semibold text-pink-200">
                    {PORTFOLIO_DATA.education.cgpa}
                  </p>
                </div>
                <div className="rounded-lg bg-[#2e1f4f] p-2.5">
                  <p className="text-[11px] text-purple-200/75">Projects</p>
                  <p className="font-mono-num font-semibold text-pink-200">04</p>
                </div>
                <div className="rounded-lg bg-[#2e1f4f] p-2.5">
                  <p className="text-[11px] text-purple-200/75">Certs</p>
                  <p className="font-mono-num font-semibold text-pink-200">04</p>
                </div>
              </div>
            </div>
          )}

          {section === 'about' && selectedHotspotId === 'fireplace' && (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-orange-300 font-medium text-xs">
                <Flame className="w-4 h-4" />
                <span>Career Goal & Motivation</span>
              </div>
              <p className="text-purple-100 leading-relaxed">{PORTFOLIO_DATA.about}</p>
            </div>
          )}

          {section === 'about' && selectedHotspotId === 'desk' && (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-sky-300 font-medium text-xs">
                <Sparkles className="w-4 h-4" />
                <span>Engineering & Database Focus</span>
              </div>
              <p className="text-purple-100 leading-relaxed">
                Hands-on project work spanning SQL, MySQL database design, Python, Java, and React.js web development—aimed at entry-level software engineering or database roles.
              </p>
            </div>
          )}

          {section === 'about' && selectedHotspotId === 'cabinet' && (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-amber-300 font-medium text-xs">
                <Award className="w-4 h-4" />
                <span>Trophy & Photo Cabinet Lightbox</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-[#2e1f4f] border border-white/12 p-3 text-center space-y-1">
                  <div className="w-10 h-10 mx-auto rounded-lg bg-amber-400/20 flex items-center justify-center text-amber-300 font-bold">
                    🏆
                  </div>
                  <p className="font-pixel text-xs font-bold text-white">Jignasa Lead</p>
                  <p className="text-[10px] text-purple-200">RGMCET Club Coordinator</p>
                </div>
                <div className="rounded-lg bg-[#2e1f4f] border border-white/12 p-3 text-center space-y-1">
                  <div className="w-10 h-10 mx-auto rounded-lg bg-sky-400/20 flex items-center justify-center text-sky-300 font-bold">
                    📜
                  </div>
                  <p className="font-pixel text-xs font-bold text-white">AWS Certified</p>
                  <p className="text-[10px] text-purple-200">Cloud Practitioner</p>
                </div>
              </div>
              <p className="text-xs text-purple-200/90 text-center pt-1">
                Showing verified academic, leadership, and professional certifications.
              </p>
            </div>
          )}

          {section === 'about' && selectedHotspotId === 'character' && (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-pink-300 font-medium text-xs">
                <User className="w-4 h-4" />
                <span>Welcome to Jyoshna&apos;s Cottage</span>
              </div>
              <div className="parchment-card rounded-lg p-3.5 space-y-1.5">
                <p className="font-semibold text-[#3d2414]">
                  {PORTFOLIO_DATA.education.degree}
                </p>
                <p className="text-xs text-[#54341e]">
                  {PORTFOLIO_DATA.education.institution} ({PORTFOLIO_DATA.education.period})
                </p>
              </div>
            </div>
          )}

          {/* EDUCATION OBJECTS */}
          {section === 'education' && selectedHotspotId === 'degree' && (
            <div className="parchment-card rounded-lg p-4 space-y-2 text-sm">
              <div className="flex items-center gap-2 text-[#704425] font-semibold text-xs">
                <GraduationCap className="w-4 h-4" />
                <span>Degree Parchment</span>
              </div>
              <p className="font-pixel text-base font-bold text-[#3d2414]">
                {PORTFOLIO_DATA.education.degree}
              </p>
              <p className="text-[#54341e]">{PORTFOLIO_DATA.education.institution}</p>
            </div>
          )}

          {section === 'education' && selectedHotspotId === 'timeline' && (
            <div className="space-y-3 text-sm">
              <div className="rounded-lg bg-[#2e1f4f] p-3.5 space-y-1.5">
                <p className="font-mono-num text-xs text-amber-300 font-semibold">
                  {PORTFOLIO_DATA.education.period}
                </p>
                <p className="font-medium text-white">
                  B.Tech Computer Science and Engineering (Data Science)
                </p>
                <p className="text-xs text-purple-200/85">
                  Rajeev Gandhi Memorial College of Engineering and Technology · {PORTFOLIO_DATA.location}
                </p>
              </div>
            </div>
          )}

          {section === 'education' && selectedHotspotId === 'books' && (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-sky-300 font-medium text-xs">
                <BookOpen className="w-4 h-4" />
                <span>Academic Standing</span>
              </div>
              <div className="parchment-card rounded-lg p-3.5 space-y-1">
                <p className="font-mono-num text-lg font-bold text-[#3d2414]">
                  CGPA : {PORTFOLIO_DATA.education.cgpaDisplay}
                </p>
                <p className="text-xs text-[#54341e]">
                  Core focus in Data Science, Databases, Algorithms, and Software Engineering.
                </p>
              </div>
            </div>
          )}

          {/* PROJECTS OBJECTS */}
          {section === 'projects' &&
            (() => {
              const proj = PORTFOLIO_DATA.projects.find((p) => p.id === selectedHotspotId);
              if (!proj) return null;
              const snippetCode =
                proj.id === 'ai-chatbot'
                  ? 'import requests\nres = requests.get(f"https://en.wikipedia.org/api/rest_v1/page/summary/{topic}")\nsummary = res.json()["extract"]'
                  : proj.id === 'voice-assistant'
                    ? 'import speech_recognition as sr, pyttsx3\nengine = pyttsx3.init()\ntext = r.recognize_google(audio)\nengine.say(text)'
                    : proj.id === 'pneumonia-detection'
                      ? 'import tensorflow as tf\nmodel = tf.keras.applications.EfficientNetB0(weights="imagenet")\npreds = model.predict(preprocessed_xray)'
                      : 'import pandas as pd, sklearn\nmodel = RandomForestRegressor()\nforecast = model.predict(historical_sales_30d)';

              return (
                <div className="space-y-3.5 text-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sky-300 font-medium text-xs">
                      <FlaskConical className="w-4 h-4" />
                      <span>Research Lab Station</span>
                    </div>
                    <span className="font-mono-num text-[11px] text-purple-200/70">
                      {proj.id.toUpperCase()}
                    </span>
                  </div>

                  <h3 className="font-pixel text-lg font-bold text-white">{proj.title}</h3>

                  <ul className="space-y-1.5 text-purple-100 leading-relaxed">
                    {proj.details.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>

                  {/* Live Code Snippet Box */}
                  <div className="rounded-lg bg-[#181028] border border-white/12 p-3 font-mono text-[11px] text-sky-200 overflow-x-auto custom-scroll">
                    <p className="text-[10px] text-purple-300 mb-1 font-semibold uppercase tracking-wider">
                      Live Implementation Snippet
                    </p>
                    <pre className="whitespace-pre">{snippetCode}</pre>
                  </div>

                  <div className="pt-2 border-t border-white/12 flex items-center justify-between gap-3">
                    <span className="font-mono-num text-xs text-sky-300">
                      {proj.technologies.join(' · ')}
                    </span>
                    <a
                      href={PORTFOLIO_DATA.contact.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-300/40 text-xs font-medium text-white transition-colors shrink-0"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>View Code</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              );
            })()}

          {/* SKILLS OBJECTS */}
          {section === 'skills' && (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-orange-300 font-medium text-xs">
                <Hammer className="w-4 h-4" />
                <span>Workshop Craft Station</span>
              </div>
              {selectedHotspotId === 'languages' && (
                <div className="rounded-lg bg-[#2e1f4f] p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-orange-300">Languages</p>
                  <p className="text-base font-medium text-white">
                    {PORTFOLIO_DATA.skills[0].items.join(' · ')}
                  </p>
                </div>
              )}
              {selectedHotspotId === 'databases' && (
                <div className="space-y-2.5">
                  <div className="rounded-lg bg-[#2e1f4f] p-3.5 space-y-1">
                    <p className="text-xs font-semibold text-sky-300">Databases</p>
                    <p className="text-white font-medium">
                      {PORTFOLIO_DATA.skills[1].items.join(' · ')}
                    </p>
                  </div>
                  <div className="rounded-lg bg-[#2e1f4f] p-3.5 space-y-1">
                    <p className="text-xs font-semibold text-emerald-300">Database Concepts</p>
                    <p className="text-white font-medium">
                      {PORTFOLIO_DATA.skills[2].items.join(' · ')}
                    </p>
                  </div>
                </div>
              )}
              {selectedHotspotId === 'web' && (
                <div className="rounded-lg bg-[#2e1f4f] p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-pink-300">Web</p>
                  <p className="text-base font-medium text-white">
                    {PORTFOLIO_DATA.skills[3].items.join(' · ')}
                  </p>
                </div>
              )}
              {selectedHotspotId === 'tools' && (
                <div className="rounded-lg bg-[#2e1f4f] p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-amber-300">Tools</p>
                  <p className="text-base font-medium text-white">
                    {PORTFOLIO_DATA.skills[4].items.join(' · ')}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* ACHIEVEMENTS OBJECTS */}
          {section === 'achievements' && (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-yellow-300 font-medium text-xs">
                <Award className="w-4 h-4" />
                <span>Recognition Pedestal</span>
              </div>
              {selectedHotspotId === 'leadership' && (
                <div className="parchment-card rounded-lg p-4 space-y-1.5">
                  <p className="font-bold text-[#3d2414]">{PORTFOLIO_DATA.leadership.role}</p>
                  <p className="text-[#4c2e1c]">{PORTFOLIO_DATA.leadership.description}</p>
                </div>
              )}
              {selectedHotspotId === 'cert-java' && (
                <div className="rounded-lg bg-[#2e1f4f] p-4">
                  <p className="font-semibold text-white">{PORTFOLIO_DATA.certifications[0].title}</p>
                  <p className="text-xs text-sky-300 mt-1">{PORTFOLIO_DATA.certifications[0].issuer}</p>
                </div>
              )}
              {selectedHotspotId === 'cert-aws' && (
                <div className="rounded-lg bg-[#2e1f4f] p-4">
                  <p className="font-semibold text-white">{PORTFOLIO_DATA.certifications[1].title}</p>
                  <p className="text-xs text-orange-300 mt-1">{PORTFOLIO_DATA.certifications[1].issuer}</p>
                </div>
              )}
              {selectedHotspotId === 'cert-ml' && (
                <div className="rounded-lg bg-[#2e1f4f] p-4">
                  <p className="font-semibold text-white">{PORTFOLIO_DATA.certifications[2].title}</p>
                  <p className="text-xs text-purple-300 mt-1">{PORTFOLIO_DATA.certifications[2].issuer}</p>
                </div>
              )}
              {selectedHotspotId === 'cert-python' && (
                <div className="rounded-lg bg-[#2e1f4f] p-4">
                  <p className="font-semibold text-white">{PORTFOLIO_DATA.certifications[3].title}</p>
                  <p className="text-xs text-emerald-300 mt-1">{PORTFOLIO_DATA.certifications[3].issuer}</p>
                </div>
              )}
            </div>
          )}

          {/* CONTACT OBJECTS */}
          {section === 'contact' && (
            <div className="space-y-3 text-sm">
              {selectedHotspotId === 'email' && (
                <div className="space-y-2.5">
                  <p className="text-xs text-rose-300 font-medium flex items-center gap-1.5">
                    <Mail className="w-4 h-4" />
                    <span>Direct Email</span>
                  </p>
                  <a
                    href={`mailto:${PORTFOLIO_DATA.contact.email}`}
                    className="block font-medium text-white underline underline-offset-4 break-all hover:text-pink-200"
                  >
                    {PORTFOLIO_DATA.contact.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                        <span>Copied to clipboard</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {selectedHotspotId === 'mailbox' && (
                <div className="space-y-2.5">
                  <p className="text-xs text-sky-300 font-medium flex items-center gap-1.5">
                    <Linkedin className="w-4 h-4" />
                    <span>LinkedIn Profile</span>
                  </p>
                  <a
                    href={PORTFOLIO_DATA.contact.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-sky-500/20 border border-sky-300/40 text-white hover:bg-sky-500/30 transition-colors"
                  >
                    <span>Open LinkedIn</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {selectedHotspotId === 'github' && (
                <div className="space-y-2.5">
                  <p className="text-xs text-purple-300 font-medium flex items-center gap-1.5">
                    <Github className="w-4 h-4" />
                    <span>GitHub Repositories</span>
                  </p>
                  <a
                    href={PORTFOLIO_DATA.contact.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-purple-500/20 border border-purple-300/40 text-white hover:bg-purple-500/30 transition-colors"
                  >
                    <span>Open GitHub (Jyoshna-28)</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {selectedHotspotId === 'noticeboard' && (
                <div className="parchment-card rounded-lg p-3.5 space-y-1.5">
                  <p className="font-semibold text-[#3d2414] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#704425]" />
                    <span>{PORTFOLIO_DATA.location}</span>
                  </p>
                  <p className="text-xs text-[#54341e]">
                    Open to entry-level Software Engineering & Database roles.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
};
