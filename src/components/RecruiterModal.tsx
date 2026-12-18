import React from 'react';
import {
  Award,
  BookOpen,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Users,
  X,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioData';

interface RecruiterModalProps {
  onClose: () => void;
}

export const RecruiterModal: React.FC<RecruiterModalProps> = ({ onClose }) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Recruiter Mode — Complete Portfolio Summary"
      className="fixed inset-0 z-40 flex items-center justify-center p-4 sm:p-6 bg-[#130c24]/82 pointer-events-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-xl border-2 border-white/20 bg-[#1e1435] text-white shadow-[0_24px_64px_rgba(8,4,18,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-white/12 bg-[#251842] rounded-t-xl">
          <div>
            <p className="text-xs font-medium text-pink-300">Recruiter Mode · Complete Dossier</p>
            <h2 className="font-pixel text-2xl sm:text-3xl font-bold text-white leading-tight">
              {PORTFOLIO_DATA.name}
            </h2>
            <p className="text-sm text-purple-200/90 mt-0.5">
              {PORTFOLIO_DATA.headline} · {PORTFOLIO_DATA.location}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled
              aria-disabled="true"
              title="Resume PDF asset is not supplied yet"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-white/20 bg-[#362357] text-white/55 text-xs font-medium cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              <span>Resume PDF Pending</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Exit Recruiter Mode"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/20 bg-white/10 hover:bg-white/15 text-sm font-medium text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scroll p-6 space-y-6">
          {/* Quick Contact Strip */}
          <div className="flex flex-wrap items-center gap-4 text-sm border-b border-white/10 pb-4">
            <a
              href={`mailto:${PORTFOLIO_DATA.contact.email}`}
              className="inline-flex items-center gap-1.5 text-pink-200 hover:text-white transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>{PORTFOLIO_DATA.contact.email}</span>
            </a>
            <span aria-hidden="true" className="text-white/25">·</span>
            <a
              href={PORTFOLIO_DATA.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sky-300 hover:text-white transition-colors"
            >
              <Linkedin className="w-4 h-4" />
              <span>LinkedIn</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span aria-hidden="true" className="text-white/25">·</span>
            <a
              href={PORTFOLIO_DATA.contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-purple-200 hover:text-white transition-colors"
            >
              <Github className="w-4 h-4" />
              <span>GitHub (Jyoshna-28)</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <span aria-hidden="true" className="text-white/25">·</span>
            <span className="inline-flex items-center gap-1.5 text-purple-200/85">
              <MapPin className="w-4 h-4 text-amber-300" />
              <span>{PORTFOLIO_DATA.location}</span>
            </span>
          </div>

          {/* About + Education 2-Column Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="parchment-card rounded-lg p-4 space-y-2">
              <h3 className="font-pixel text-base font-bold text-[#3d2414]">Profile Summary</h3>
              <p className="text-sm leading-relaxed text-[#422818]">
                {PORTFOLIO_DATA.about}
              </p>
            </section>

            <section className="rounded-lg border border-white/15 bg-[#291c47] p-4 space-y-2">
              <h3 className="font-pixel text-base font-bold text-amber-300 flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                <span>Education</span>
              </h3>
              <p className="font-semibold text-white text-sm">
                {PORTFOLIO_DATA.education.degree}
              </p>
              <p className="text-sm text-purple-100/90">
                {PORTFOLIO_DATA.education.institution}
              </p>
              <p className="font-mono-num text-xs text-pink-200 pt-1">
                {PORTFOLIO_DATA.education.period} · CGPA: {PORTFOLIO_DATA.education.cgpa}
              </p>
            </section>
          </div>

          {/* Projects */}
          <section className="space-y-3">
            <h3 className="font-pixel text-lg font-bold text-sky-300">Projects (04)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {PORTFOLIO_DATA.projects.map((project, idx) => (
                <article
                  key={project.id}
                  className="rounded-lg border border-white/12 bg-[#291c47] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <h4 className="font-pixel text-base font-bold text-white">
                      0{idx + 1}. {project.title}
                    </h4>
                    <ul className="space-y-1 text-sm text-purple-100/90 leading-relaxed">
                      {project.details.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-xs font-mono-num text-sky-300 pt-2 border-t border-white/10">
                    {project.technologies.join(' · ')}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* Technical Skills */}
          <section className="space-y-3">
            <h3 className="font-pixel text-lg font-bold text-orange-300">Technical Skills</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {PORTFOLIO_DATA.skills.map((group) => (
                <div
                  key={group.category}
                  className="rounded-lg border border-white/12 bg-[#291c47] p-3.5 space-y-1"
                >
                  <p className="text-xs font-semibold text-orange-300">{group.category}</p>
                  <p className="text-sm text-white">{group.items.join(' · ')}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Certifications & Leadership */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <section className="space-y-2.5">
              <h3 className="font-pixel text-lg font-bold text-yellow-300 flex items-center gap-2">
                <Award className="w-4 h-4" />
                <span>Certifications (04)</span>
              </h3>
              <div className="divide-y divide-white/10 rounded-lg border border-white/12 bg-[#291c47]">
                {PORTFOLIO_DATA.certifications.map((cert) => (
                  <div key={cert.title} className="px-4 py-2.5">
                    <p className="text-sm font-medium text-white">{cert.title}</p>
                    <p className="text-xs text-purple-200/80">{cert.issuer}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-2.5">
              <h3 className="font-pixel text-lg font-bold text-purple-300 flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span>Leadership</span>
              </h3>
              <div className="rounded-lg border border-white/12 bg-[#291c47] p-4 space-y-1.5">
                <p className="text-sm font-semibold text-white">
                  {PORTFOLIO_DATA.leadership.role}
                </p>
                <p className="text-sm text-purple-100/90">
                  {PORTFOLIO_DATA.leadership.description}
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
