import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MessageSquare, Send, X } from 'lucide-react';
import { BUILDING_MAP, PORTFOLIO_DATA, SectionId } from '../data/portfolioData';
import { PixelAvatar } from './PixelAvatar';

interface GuideDialogueProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  section: SectionId | null;
  hotspotId: string | null;
  onSpeakingChange: (speaking: boolean) => void;
  isInterior: boolean;
}

function getContextualGreeting(section: SectionId | null, hotspotId: string | null): string {
  if (!section) {
    return "Hi! I'm Jyoshna. Click any building on my island to walk inside together, or ask me about my projects, skills, and goals!";
  }
  if (hotspotId === 'ai-chatbot') {
    return 'Here is my AI Chatbot System—built with Python, NLP, and the Wikipedia API to return summarized answers and images.';
  }
  if (hotspotId === 'voice-assistant') {
    return 'This is my Virtual Voice Assistant using Python, Speech Recognition, and pyttsx3 for spoken commands and email sending.';
  }
  if (hotspotId === 'pneumonia-detection') {
    return 'My Pneumonia Detection System uses Python, TensorFlow, CNNs, and EfficientNetB0 to classify chest X-rays as pneumonia or normal.';
  }
  if (hotspotId === 'sales-prediction') {
    return 'This Sales Prediction System uses Python, Pandas, scikit-learn, and Matplotlib to forecast 30-day demand across men, women, and kids categories.';
  }
  switch (section) {
    case 'about':
      return "Welcome inside my cottage! Take a look around the fireplace, writing desk, and framed portrait—or ask me anything about my background.";
    case 'education':
      return "Welcome to the Village Library! Here I showcase my B.Tech CSE (Data Science) studies at RGMCET (2022–2026) with an 8.2/10 CGPA.";
    case 'projects':
      return 'Step into the Research Lab! Click any of the four project stations around us, or ask me how I built them.';
    case 'skills':
      return 'Welcome to my Crafting Workshop! Inspect my programming tomes, SQL/MySQL & MongoDB craft table, React bench, and developer tools.';
    case 'achievements':
      return 'Welcome to the Trophy Hall! Explore my four certifications from edX, AWS, and Infosys Springboard alongside my Jignasa Club Lead role.';
    case 'contact':
      return "You've reached the Village Post Office! Pick up my email counter, red LinkedIn postbox, or GitHub parcel crate—or send a question right here.";
  }
}

function getSuggestedPrompts(section: SectionId | null): string[] {
  switch (section) {
    case 'about':
      return ['What roles are you seeking?', 'Summarize your background'];
    case 'education':
      return ['Tell me about your degree', 'What is your CGPA?'];
    case 'projects':
      return ['Explain Pneumonia Detection', 'Compare your four projects'];
    case 'skills':
      return ['Which databases do you use?', 'What languages do you know?'];
    case 'achievements':
      return ['Tell me about your AWS cert', 'What did you lead at RGMCET?'];
    case 'contact':
      return ['How can I contact you?', 'Is a resume PDF available?'];
    default:
      return ['Introduce yourself', 'Which tech roles fit you?', 'Tell me about your projects'];
  }
}

function clientVerifiedFallback(question: string, section: SectionId | null): string {
  const q = question.toLowerCase();
  if (q.includes('pneumonia') || q.includes('x-ray')) {
    return 'My Pneumonia Detection System uses Python, TensorFlow, CNNs, and EfficientNetB0 with image preprocessing to classify chest X-rays as pneumonia or normal.';
  }
  if (q.includes('database') || q.includes('sql') || q.includes('mysql') || q.includes('mongo')) {
    return 'I have project experience with MySQL and MongoDB, focusing on SQL queries, joins, and normalization.';
  }
  if (q.includes('cgpa') || q.includes('degree') || q.includes('college') || section === 'education') {
    return `I am a 2026 ${PORTFOLIO_DATA.education.degree} graduate from ${PORTFOLIO_DATA.education.institution} with an ${PORTFOLIO_DATA.education.cgpa} CGPA.`;
  }
  if (q.includes('cert') || q.includes('aws') || q.includes('jignasa') || q.includes('lead')) {
    return 'I hold certifications in Java Programming (edX), AWS Certified Cloud Practitioner, Introduction to Machine Learning, and Python for Data Science, and served as Club Lead for Jignasa Club at RGMCET.';
  }
  if (q.includes('contact') || q.includes('email') || q.includes('github') || q.includes('linkedin')) {
    return `Reach me at ${PORTFOLIO_DATA.contact.email}, on LinkedIn (in/penugondajyoshna), or on GitHub (Jyoshna-28).`;
  }
  return PORTFOLIO_DATA.about;
}

export const GuideDialogue: React.FC<GuideDialogueProps> = ({
  open,
  onOpenChange,
  section,
  hotspotId,
  onSpeakingChange,
  isInterior,
}) => {
  const [message, setMessage] = useState(() => getContextualGreeting(section, hotspotId));
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const speakTimerRef = useRef<number | null>(null);

  const suggestions = useMemo(() => getSuggestedPrompts(section), [section]);
  const locationTitle = section ? BUILDING_MAP[section].buildingName : 'Island Plaza';

  useEffect(() => {
    setMessage(getContextualGreeting(section, hotspotId));
  }, [section, hotspotId]);

  useEffect(() => {
    return () => {
      if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);
    };
  }, []);

  const triggerSpeak = () => {
    if (speakTimerRef.current) window.clearTimeout(speakTimerRef.current);
    onSpeakingChange(true);
    speakTimerRef.current = window.setTimeout(() => {
      onSpeakingChange(false);
    }, 2800);
  };

  const askGuide = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;
    setInputValue('');
    setLoading(true);
    triggerSpeak();

    try {
      const res = await fetch('/api/guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          section,
          hotspotId,
        }),
      });
      if (!res.ok) throw new Error('Guide endpoint unavailable');
      const data = (await res.json()) as { reply?: string };
      setMessage(data.reply?.trim() || clientVerifiedFallback(trimmed, section));
    } catch {
      setMessage(clientVerifiedFallback(trimmed, section));
    } finally {
      setLoading(false);
      triggerSpeak();
    }
  };

  // Compact RPG talk trigger button when dialogue bubble is closed
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        className={`fixed z-20 pointer-events-auto inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border-2 border-pink-300/70 bg-[#251742]/94 hover:bg-[#34225c] text-white shadow-lg transition-colors cursor-pointer ${
          isInterior
            ? 'bottom-[74px] left-4 sm:bottom-20 sm:left-8'
            : 'bottom-16 left-4 sm:bottom-6 sm:left-4 lg:bottom-6 lg:left-[350px]'
        }`}
      >
        <PixelAvatar className="w-6 h-6" />
        <span className="font-pixel text-xs sm:text-sm text-pink-200 whitespace-nowrap">
          Talk to Jyoshna
        </span>
        <MessageSquare className="w-3.5 h-3.5 text-pink-300" />
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Jyoshna Guide Dialogue"
      className={`fixed z-30 pointer-events-auto w-[min(420px,calc(100vw-2rem))] rounded-xl border-2 border-[#e9a87c] bg-[#24163d]/96 text-white shadow-2xl p-3.5 sm:p-4 ${
        isInterior
          ? 'bottom-[74px] left-4 sm:bottom-20 sm:left-8'
          : 'bottom-16 left-4 sm:bottom-6 sm:left-4 lg:bottom-6 lg:left-[350px]'
      }`}
    >
      {/* Header Ribbon */}
      <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-white/12">
        <div className="flex items-center gap-2.5 min-w-0">
          <PixelAvatar className="w-8 h-8 shrink-0" />
          <div className="leading-tight min-w-0">
            <span className="block font-pixel text-sm font-bold text-[#ffd5ea]">
              Jyoshna
            </span>
            <span className="block text-[11px] text-amber-200/85 truncate">
              {locationTitle}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label="Close guide dialogue"
          className="p-1.5 rounded-md text-purple-200 hover:text-white hover:bg-white/10 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Speech Bubble Body */}
      <div className="rounded-lg bg-[#f6e8cf] text-[#3a2314] border border-[#b08053] px-3 py-2.5 text-xs sm:text-sm leading-relaxed">
        {loading ? 'Thinking about your question...' : message}
      </div>

      {/* Contextual Quick Dialogue Choices */}
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {suggestions.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={loading}
            onClick={() => askGuide(prompt)}
            className="px-2.5 py-1 rounded-md border border-pink-300/40 bg-[#352259] hover:bg-[#493078] text-[11px] font-medium text-pink-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Compact Ask Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          askGuide(inputValue);
        }}
        className="mt-2.5 flex items-center gap-1.5"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          maxLength={220}
          placeholder="Ask Jyoshna about her portfolio..."
          className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-[#190f2b] border border-white/20 text-xs text-white placeholder:text-purple-200/50 focus:outline-none focus:border-pink-300"
        />
        <button
          type="submit"
          disabled={loading || !inputValue.trim()}
          aria-label="Send question"
          className="px-3 py-1.5 rounded-lg bg-[#f472b6] hover:bg-[#f785c0] text-[#281230] font-semibold text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="sr-only sm:not-sr-only">Ask</span>
        </button>
      </form>
    </div>
  );
};
