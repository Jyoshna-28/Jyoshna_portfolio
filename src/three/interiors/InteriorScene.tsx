import React, { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { SectionId } from '../../data/portfolioData';
import { SkyDome } from '../SakuraAndAtmosphere';
import { InteriorCameraRig, InteriorHotspot } from './InteriorShared';
import { ABOUT_EXIT_ANCHOR, ABOUT_HOTSPOTS, AboutInterior } from './AboutInterior';
import {
  EDUCATION_EXIT_ANCHOR,
  EDUCATION_HOTSPOTS,
  EducationInterior,
} from './EducationInterior';
import {
  PROJECTS_EXIT_ANCHOR,
  PROJECTS_HOTSPOTS,
  ProjectsInterior,
} from './ProjectsInterior';
import { SKILLS_EXIT_ANCHOR, SKILLS_HOTSPOTS, SkillsInterior } from './SkillsInterior';
import {
  ACHIEVEMENTS_EXIT_ANCHOR,
  ACHIEVEMENTS_HOTSPOTS,
  AchievementsInterior,
} from './AchievementsInterior';
import { CONTACT_EXIT_ANCHOR, CONTACT_HOTSPOTS, ContactInterior } from './ContactInterior';

export function getInteriorMeta(section: SectionId): {
  hotspots: InteriorHotspot[];
  exitAnchor: [number, number, number];
  bgColor: string;
} {
  switch (section) {
    case 'about':
      return { hotspots: ABOUT_HOTSPOTS, exitAnchor: ABOUT_EXIT_ANCHOR, bgColor: '#433b7a' };
    case 'education':
      return {
        hotspots: EDUCATION_HOTSPOTS,
        exitAnchor: EDUCATION_EXIT_ANCHOR,
        bgColor: '#433b7a',
      };
    case 'projects':
      return {
        hotspots: PROJECTS_HOTSPOTS,
        exitAnchor: PROJECTS_EXIT_ANCHOR,
        bgColor: '#36326b',
      };
    case 'skills':
      return { hotspots: SKILLS_HOTSPOTS, exitAnchor: SKILLS_EXIT_ANCHOR, bgColor: '#433b7a' };
    case 'achievements':
      return {
        hotspots: ACHIEVEMENTS_HOTSPOTS,
        exitAnchor: ACHIEVEMENTS_EXIT_ANCHOR,
        bgColor: '#433b7a',
      };
    case 'contact':
      return { hotspots: CONTACT_HOTSPOTS, exitAnchor: CONTACT_EXIT_ANCHOR, bgColor: '#433b7a' };
  }
}

const _proj = new THREE.Vector3();

const InteriorTagProjector: React.FC<{
  hotspots: InteriorHotspot[];
  selectedHotspotId: string | null;
  exitAnchor: [number, number, number];
  tagRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
}> = ({ hotspots, selectedHotspotId, exitAnchor, tagRefs }) => {
  const { camera, size } = useThree();

  useFrame(() => {
    const hw = size.width * 0.5;
    const hh = size.height * 0.5;

    for (let i = 0; i < hotspots.length; i++) {
      const hs = hotspots[i];
      const el = tagRefs.current[hs.id];
      if (!el) continue;
      if (hs.id === selectedHotspotId) {
        el.style.visibility = 'hidden';
        continue;
      }
      _proj.set(...hs.tagPosition).project(camera);
      if (_proj.z > 1) {
        el.style.visibility = 'hidden';
      } else {
        const rawX = _proj.x * hw + hw;
        const rawY = -_proj.y * hh + hh;
        if (rawX < 40 || rawX > size.width - 40 || rawY < 130 || rawY > size.height - 90) {
          el.style.visibility = 'hidden';
        } else {
          const px = THREE.MathUtils.clamp(rawX, 92, size.width - 92);
          const py = THREE.MathUtils.clamp(rawY, 136, size.height - 96);
          el.style.visibility = 'visible';
          el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      }
    }

    const exitEl = tagRefs.current['__exit__'];
    if (exitEl) {
      _proj.set(...exitAnchor).project(camera);
      if (_proj.z > 1) {
        exitEl.style.visibility = 'hidden';
      } else {
        const rawX = _proj.x * hw + hw;
        const rawY = -_proj.y * hh + hh;
        if (rawX < 30 || rawX > size.width - 30 || rawY < 120 || rawY > size.height - 80) {
          exitEl.style.visibility = 'hidden';
        } else {
          const px = THREE.MathUtils.clamp(rawX, 82, size.width - 82);
          const py = THREE.MathUtils.clamp(rawY, 136, size.height - 96);
          exitEl.style.visibility = 'visible';
          exitEl.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      }
    }
  });

  return null;
};

interface InteriorSceneProps {
  /** When false, room geometry preloads invisibly in the shared canvas without taking over the camera */
  active: boolean;
  section: SectionId;
  selectedHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
  onExit: () => void;
  isExiting: boolean;
  isSpeaking: boolean;
  onClickGuide: () => void;
  roomResetSignal: number;
  tagRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
}

export const InteriorScene: React.FC<InteriorSceneProps> = ({
  active,
  section,
  selectedHotspotId,
  onSelectHotspot,
  onExit,
  isExiting,
  isSpeaking,
  onClickGuide,
  roomResetSignal,
  tagRefs,
}) => {
  const meta = useMemo(() => getInteriorMeta(section), [section]);
  const activeHotspot = useMemo(
    () => meta.hotspots.find((h) => h.id === selectedHotspotId) ?? null,
    [meta.hotspots, selectedHotspotId],
  );

  return (
    <group visible={active}>
      {active && (
        <>
          <SkyDome />
          <InteriorCameraRig
            activeHotspot={activeHotspot}
            resetSignal={roomResetSignal}
            isExiting={isExiting}
          />
          <InteriorTagProjector
            hotspots={meta.hotspots}
            selectedHotspotId={selectedHotspotId}
            exitAnchor={meta.exitAnchor}
            tagRefs={tagRefs}
          />
        </>
      )}

      {section === 'about' && (
        <AboutInterior
          selectedHotspot={selectedHotspotId}
          onSelectHotspot={(id) => onSelectHotspot(id)}
          onExit={onExit}
          isExiting={isExiting}
          isSpeaking={isSpeaking}
          onClickGuide={onClickGuide}
        />
      )}
      {section === 'education' && (
        <EducationInterior
          selectedHotspot={selectedHotspotId}
          onSelectHotspot={(id) => onSelectHotspot(id)}
          onExit={onExit}
          isExiting={isExiting}
          isSpeaking={isSpeaking}
          onClickGuide={onClickGuide}
        />
      )}
      {section === 'projects' && (
        <ProjectsInterior
          selectedHotspot={selectedHotspotId}
          onSelectHotspot={(id) => onSelectHotspot(id)}
          onExit={onExit}
          isExiting={isExiting}
          isSpeaking={isSpeaking}
          onClickGuide={onClickGuide}
        />
      )}
      {section === 'skills' && (
        <SkillsInterior
          selectedHotspot={selectedHotspotId}
          onSelectHotspot={(id) => onSelectHotspot(id)}
          onExit={onExit}
          isExiting={isExiting}
          isSpeaking={isSpeaking}
          onClickGuide={onClickGuide}
        />
      )}
      {section === 'achievements' && (
        <AchievementsInterior
          selectedHotspot={selectedHotspotId}
          onSelectHotspot={(id) => onSelectHotspot(id)}
          onExit={onExit}
          isExiting={isExiting}
          isSpeaking={isSpeaking}
          onClickGuide={onClickGuide}
        />
      )}
      {section === 'contact' && (
        <ContactInterior
          selectedHotspot={selectedHotspotId}
          onSelectHotspot={(id) => onSelectHotspot(id)}
          onExit={onExit}
          isExiting={isExiting}
          isSpeaking={isSpeaking}
          onClickGuide={onClickGuide}
        />
      )}
    </group>
  );
};
