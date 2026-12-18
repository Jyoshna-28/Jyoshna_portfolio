import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BUILDING_CONFIGS,
  BUILDING_MAP,
  PLAZA_HOME_SPOT,
  SectionId,
} from './data/portfolioData';
import { ViewPhase, WorldScene } from './three/WorldScene';
import { TopNav } from './components/TopNav';
import { HeroOverlay } from './components/HeroOverlay';
import { InteriorHUD } from './components/InteriorHUD';
import { GuideDialogue } from './components/GuideDialogue';
import { RecruiterModal } from './components/RecruiterModal';

export default function App() {
  const [viewPhase, setViewPhase] = useState<ViewPhase>('exterior');
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [exitingFromSection, setExitingFromSection] = useState<SectionId | null>(null);
  const [walkWaypoints, setWalkWaypoints] = useState<[number, number, number][]>([
    PLAZA_HOME_SPOT,
  ]);
  const [doorOpenSection, setDoorOpenSection] = useState<SectionId | null>(null);

  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const [recruiterOpen, setRecruiterOpen] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [roomResetSignal, setRoomResetSignal] = useState(0);
  const [showLabels, setShowLabels] = useState(true);

  const [guideOpen, setGuideOpen] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const timersRef = useRef<number[]>([]);
  const interiorTagRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Keep latest values in refs so arrival callbacks always see clean state
  const viewPhaseRef = useRef(viewPhase);
  viewPhaseRef.current = viewPhase;
  const activeSectionRef = useRef(activeSection);
  activeSectionRef.current = activeSection;

  const clearTransitionTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTransitionTimers();
  }, [clearTransitionTimers]);

  // Begin door swing open + camera glide straight through open exterior doorway into interior
  const startDoorDollyIn = useCallback(
    (section: SectionId) => {
      clearTransitionTimers();
      setDoorOpenSection(section);
      setViewPhase('door_dolly_in');

      const tEnter = window.setTimeout(() => {
        setDoorOpenSection(null);
        setViewPhase('interior');
        setRoomResetSignal((n) => n + 1);
      }, 420);

      timersRef.current = [tEnter];
    },
    [clearTransitionTimers],
  );

  // Start walking Jyoshna along the stone pathway toward a target building
  const startWalkToBuilding = useCallback(
    (targetSection: SectionId, fromSection: SectionId | null) => {
      clearTransitionTimers();
      const targetCfg = BUILDING_MAP[targetSection];
      setActiveSection(targetSection);
      setExitingFromSection(fromSection);
      setDoorOpenSection(null);
      setViewPhase('walking_in');

      if (fromSection) {
        const fromCfg = BUILDING_MAP[fromSection];
        const fromPorch = fromCfg.walkPath[fromCfg.walkPath.length - 1];
        setWalkWaypoints([
          fromPorch,
          [0, 0.78, 1.0],
          ...targetCfg.walkPath.slice(1),
        ]);
      } else {
        setWalkWaypoints(targetCfg.walkPath);
      }

      // Open door slightly early once she is near porch; safety timeout also triggers dolly if needed
      const tDoorPreOpen = window.setTimeout(() => {
        if (viewPhaseRef.current === 'walking_in' && activeSectionRef.current === targetSection) {
          setDoorOpenSection(targetSection);
        }
      }, 1050);

      const tSafetyArrive = window.setTimeout(() => {
        if (viewPhaseRef.current === 'walking_in' && activeSectionRef.current === targetSection) {
          startDoorDollyIn(targetSection);
        }
      }, 2400);

      timersRef.current = [tDoorPreOpen, tSafetyArrive];
    },
    [clearTransitionTimers, startDoorDollyIn],
  );

  // Click a building / top nav link / Explore My World
  const handleEnterBuilding = useCallback(
    (section: SectionId) => {
      clearTransitionTimers();
      setRecruiterOpen(false);
      setSelectedHotspotId(null);

      const phase = viewPhaseRef.current;
      const current = activeSectionRef.current;

      // Already inside the same building: reset room overview
      if (phase === 'interior' && current === section) {
        setRoomResetSignal((n) => n + 1);
        return;
      }

      // Currently inside another building: step out its exit door -> walk across plaza -> enter new building
      if ((phase === 'interior' || phase === 'exiting_interior') && current) {
        const previousSection = current;
        setViewPhase('exiting_interior');
        const tCrossWalk = window.setTimeout(() => {
          startWalkToBuilding(section, previousSection);
        }, 440);
        timersRef.current = [tCrossWalk];
        return;
      }

      // From exterior or mid-return walk: walk smoothly up path to selected building
      startWalkToBuilding(section, null);
    },
    [clearTransitionTimers, startWalkToBuilding],
  );

  // Reverse choreography: Exit door opens -> glide out to exterior doorway -> close door -> walk back to plaza -> restore saved camera
  const handleExitToIsland = useCallback(() => {
    clearTransitionTimers();
    setRecruiterOpen(false);
    setSelectedHotspotId(null);

    const phase = viewPhaseRef.current;
    const current = activeSectionRef.current;

    if (phase === 'exterior') {
      setActiveSection(null);
      setDoorOpenSection(null);
      return;
    }

    const beginExteriorReturn = (fromId: SectionId | null) => {
      setExitingFromSection(fromId);
      setViewPhase('exiting_exterior');
      if (fromId) {
        const cfg = BUILDING_MAP[fromId];
        setDoorOpenSection(fromId);
        setWalkWaypoints([...cfg.walkPath].reverse());
      } else {
        setDoorOpenSection(null);
        setWalkWaypoints([PLAZA_HOME_SPOT]);
      }

      const tCloseDoor = window.setTimeout(() => {
        setDoorOpenSection(null);
      }, 280);

      const tSafetyDone = window.setTimeout(() => {
        if (viewPhaseRef.current === 'exiting_exterior') {
          setViewPhase('exterior');
          setActiveSection(null);
          setExitingFromSection(null);
          setDoorOpenSection(null);
          setWalkWaypoints([PLAZA_HOME_SPOT]);
        }
      }, 3400);

      timersRef.current = [tCloseDoor, tSafetyDone];
    };

    if (phase === 'interior' || phase === 'exiting_interior') {
      setViewPhase('exiting_interior');
      const tStepOut = window.setTimeout(() => {
        beginExteriorReturn(current);
      }, 450);
      timersRef.current = [tStepOut];
    } else {
      // Mid-walk or doorway dolly: turn back smoothly to plaza
      setDoorOpenSection(null);
      setExitingFromSection(current);
      setViewPhase('exiting_exterior');
      const midStep = current
        ? BUILDING_MAP[current].walkPath[1] ?? PLAZA_HOME_SPOT
        : PLAZA_HOME_SPOT;
      setWalkWaypoints([midStep, PLAZA_HOME_SPOT]);
      const tFinish = window.setTimeout(() => {
        if (viewPhaseRef.current === 'exiting_exterior') {
          setViewPhase('exterior');
          setActiveSection(null);
          setExitingFromSection(null);
        }
      }, 1300);
      timersRef.current = [tFinish];
    }
  }, [clearTransitionTimers]);

  // Triggered by JyoshnaCharacter when exterior walk finishes
  const handleCharacterArrive = useCallback(() => {
    const phase = viewPhaseRef.current;
    const current = activeSectionRef.current;
    if (phase === 'walking_in' && current) {
      startDoorDollyIn(current);
    } else if (phase === 'exiting_exterior') {
      clearTransitionTimers();
      setViewPhase('exterior');
      setActiveSection(null);
      setExitingFromSection(null);
      setDoorOpenSection(null);
      setWalkWaypoints([PLAZA_HOME_SPOT]);
    }
  }, [clearTransitionTimers, startDoorDollyIn]);

  // Home / Reset Camera View
  const handleSelectHome = useCallback(() => {
    setResetSignal((n) => n + 1);
    if (viewPhaseRef.current === 'exterior') {
      setActiveSection(null);
      return;
    }
    handleExitToIsland();
  }, [handleExitToIsland]);

  const handleExploreWorld = useCallback(() => {
    handleEnterBuilding(BUILDING_CONFIGS[0].id);
  }, [handleEnterBuilding]);

  const handleClickGuide = useCallback(() => {
    setGuideOpen(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (recruiterOpen) {
          setRecruiterOpen(false);
        } else if (guideOpen) {
          setGuideOpen(false);
        } else if (viewPhase === 'interior' && selectedHotspotId) {
          setSelectedHotspotId(null);
        } else if (viewPhase !== 'exterior') {
          handleExitToIsland();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [recruiterOpen, guideOpen, viewPhase, selectedHotspotId, handleExitToIsland]);

  const isInRoom = viewPhase === 'interior';
  const showExteriorHero = viewPhase === 'exterior';

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#261d4f] select-none">
      {/* Persistent Single-Canvas 3D World & Seamless Building Interiors */}
      <WorldScene
        viewPhase={viewPhase}
        activeSection={activeSection}
        exitingFromSection={exitingFromSection}
        walkWaypoints={walkWaypoints}
        doorOpenSection={doorOpenSection}
        onEnterBuilding={handleEnterBuilding}
        onExitToIsland={handleExitToIsland}
        onCharacterArrive={handleCharacterArrive}
        onClickGuide={handleClickGuide}
        isSpeaking={isSpeaking}
        selectedHotspotId={selectedHotspotId}
        onSelectHotspot={setSelectedHotspotId}
        resetSignal={resetSignal}
        roomResetSignal={roomResetSignal}
        showLabels={showLabels && !recruiterOpen}
        interiorTagRefs={interiorTagRefs}
      />

      {/* Top Navigation */}
      <TopNav
        activeSection={activeSection}
        onSelectHome={handleSelectHome}
        onSelectSection={handleEnterBuilding}
      />

      {/* Exterior Homepage Intro, Parchment Stats Card & Controls (hidden inside buildings or transitions) */}
      {showExteriorHero && (
        <HeroOverlay
          onExploreWorld={handleExploreWorld}
          onOpenRecruiterMode={() => setRecruiterOpen(true)}
          onResetCamera={handleSelectHome}
          showLabels={showLabels}
          onToggleLabels={() => setShowLabels((v) => !v)}
        />
      )}

      {/* Dedicated 3D Interior Controls, Hotspot Tags & Tailored Object Cards */}
      {isInRoom && activeSection && !recruiterOpen && (
        <InteriorHUD
          section={activeSection}
          selectedHotspotId={selectedHotspotId}
          onSelectHotspot={setSelectedHotspotId}
          onResetRoomCamera={() => {
            setSelectedHotspotId(null);
            setRoomResetSignal((n) => n + 1);
          }}
          onExit={handleExitToIsland}
          tagRefs={interiorTagRefs}
        />
      )}

      {/* Interactive Virtual Guide Dialogue Bubble (Exterior Plaza & All Room Interiors) */}
      {(viewPhase === 'exterior' || viewPhase === 'interior') && !recruiterOpen && (
        <GuideDialogue
          open={guideOpen}
          onOpenChange={setGuideOpen}
          section={viewPhase === 'interior' ? activeSection : null}
          hotspotId={viewPhase === 'interior' ? selectedHotspotId : null}
          onSpeakingChange={setIsSpeaking}
          isInterior={viewPhase === 'interior'}
        />
      )}

      {/* Recruiter Mode Full Dossier */}
      {recruiterOpen && <RecruiterModal onClose={() => setRecruiterOpen(false)} />}
    </main>
  );
}
