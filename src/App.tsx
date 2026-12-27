import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Camera,
  Droplets,
  Gamepad2,
  Home,
  Music,
  RotateCcw,
  Sparkles,
  Star,
  Sun,
  Volume2,
  VolumeX,
  Wand2,
  EyeOff,
  Eye
} from 'lucide-react';
import {
  DECOR_ITEMS,
  PET_SPEECHES,
  RARE_VISITORS
} from './data/gameData';
import type {
  AccessorySlot,
  EvolutionStage,
  IslandTheme,
  RareVisitor,
  ViewMode
} from './data/gameData';
import { MascotDisplay } from './components/MascotDisplay';
import type { EquippedAccessories } from './components/MascotDisplay';
import { MeadowDecor } from './components/MeadowDecor';
import { ArcadeGame } from './components/ArcadeGame';
import { StudioDrawer } from './components/StudioDrawer';
import { BlindBoxPoster } from './components/BlindBoxPoster';
import { soundEngine } from './audio/soundEngine';

interface FloatingBurst {
  id: number;
  x: number;
  y: number;
  text: string;
}

const STORAGE_KEY = 'tama_eco_save_v1';

interface SavedState {
  stage: EvolutionStage;
  theme: IslandTheme;
  stars: number;
  ecoExp: number;
  totalCarbonGrams: number;
  bestArcadeScore: number;
  equipped: EquippedAccessories;
  ownedItems: string[];
  activeDecors: string[];
  unlockedVisitors: string[];
  activeVisitorId: string | null;
}

const DEFAULT_SAVE: SavedState = {
  stage: 1,
  theme: 'day',
  stars: 35,
  ecoExp: 24,
  totalCarbonGrams: 120,
  bestArcadeScore: 0,
  equipped: { head: null, eyes: null, neck: null },
  ownedItems: ['head-headphones', 'neck-scarf', 'decor-windmill'],
  activeDecors: ['decor-windmill'],
  unlockedVisitors: ['porpoise'],
  activeVisitorId: 'porpoise'
};

function loadInitialSave(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE;
    return { ...DEFAULT_SAVE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SAVE;
  }
}

export function App() {
  const initialSave = useRef<SavedState>(loadInitialSave()).current;

  const [view, setView] = useState<ViewMode>(initialSave.stage === 1 ? 'hatch' : 'home');
  const [studioInitialTab, setStudioInitialTab] = useState<'dress' | 'album'>('dress');
  const [arcadeShowcaseSeed, setArcadeShowcaseSeed] = useState(false);

  const [stage, setStage] = useState<EvolutionStage>(initialSave.stage);
  const [theme, setTheme] = useState<IslandTheme>(initialSave.theme);
  const [stars, setStars] = useState<number>(initialSave.stars);
  const [ecoExp, setEcoExp] = useState<number>(initialSave.ecoExp);
  const [totalCarbonGrams, setTotalCarbonGrams] = useState<number>(initialSave.totalCarbonGrams);
  const [bestArcadeScore, setBestArcadeScore] = useState<number>(initialSave.bestArcadeScore);
  const [equipped, setEquipped] = useState<EquippedAccessories>(initialSave.equipped);
  const [ownedItems, setOwnedItems] = useState<string[]>(initialSave.ownedItems);
  const [activeDecors, setActiveDecors] = useState<string[]>(initialSave.activeDecors);
  const [unlockedVisitors, setUnlockedVisitors] = useState<string[]>(initialSave.unlockedVisitors);
  const [activeVisitorId, setActiveVisitorId] = useState<string | null>(initialSave.activeVisitorId);

  const [eggTaps, setEggTaps] = useState(0);
  const [animState, setAnimState] = useState<'idle' | 'poke' | 'jump' | 'dance'>('idle');
  const [speech, setSpeech] = useState<string>('戳戳我、晒晒太阳，或者去玩街机帮小岛吸收碳足迹吧~ ✨');
  const [speechKey, setSpeechKey] = useState(0);
  const [bursts, setBursts] = useState<FloatingBurst[]>([]);
  const [muted, setMuted] = useState(false);
  const [showEvolutionModal, setShowEvolutionModal] = useState(false);
  const [hideStudioBar, setHideStudioBar] = useState(false);
  const [careEffect, setCareEffect] = useState<'sun' | 'water' | 'music' | null>(null);

  const burstIdRef = useRef(1);
  const animTimerRef = useRef<number | null>(null);
  const homeStageRef = useRef<HTMLDivElement | null>(null);

  // Support URL query presets (?scene=hatch|home|arcade|dress|album|poster&clean=1) for seamless preview & screenshots
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const scene = params.get('scene');
    const clean = params.get('clean');
    if (clean === '1') setHideStudioBar(true);

    if (scene === 'hatch') {
      setStage(1);
      setEggTaps(1);
      setView('hatch');
    } else if (scene === 'home') {
      setStage(2);
      setTheme('day');
      setEquipped({ head: 'head-headphones', eyes: null, neck: 'neck-scarf' });
      setActiveDecors(['decor-windmill', 'decor-clover', 'decor-mushroom']);
      setUnlockedVisitors(['porpoise', 'redpanda']);
      setActiveVisitorId('porpoise');
      setEcoExp(72);
      setStars(88);
      setTotalCarbonGrams(265);
      setSpeech('软绵绵弹回去！今天也要和芽团一起把地球变温柔呀 ✨');
      setView('home');
    } else if (scene === 'arcade') {
      setStage(2);
      setTheme('day');
      setArcadeShowcaseSeed(true);
      setView('arcade');
    } else if (scene === 'dress') {
      setStage(3);
      setTheme('aurora');
      setStars(120);
      setEcoExp(120);
      setOwnedItems(['head-headphones', 'head-strawhat', 'eyes-heart', 'neck-scarf', 'neck-camera', 'decor-windmill', 'decor-rainbow']);
      setEquipped({ head: 'head-strawhat', eyes: 'eyes-heart', neck: 'neck-camera' });
      setStudioInitialTab('dress');
      setView('studio');
    } else if (scene === 'album') {
      setStage(3);
      setTheme('aurora');
      setStars(120);
      setUnlockedVisitors(['porpoise', 'redpanda', 'snowleopard', 'ibis']);
      setActiveVisitorId('porpoise');
      setStudioInitialTab('album');
      setView('studio');
    } else if (scene === 'poster') {
      setStage(3);
      setTheme('aurora');
      setEcoExp(120);
      setTotalCarbonGrams(480);
      setEquipped({ head: 'head-headphones', eyes: 'eyes-heart', neck: 'neck-aura' });
      setUnlockedVisitors(['porpoise', 'redpanda', 'snowleopard', 'ibis']);
      setView('poster');
    }
  }, []);

  // Persist save state
  useEffect(() => {
    try {
      const payload: SavedState = {
        stage,
        theme,
        stars,
        ecoExp,
        totalCarbonGrams,
        bestArcadeScore,
        equipped,
        ownedItems,
        activeDecors,
        unlockedVisitors,
        activeVisitorId
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore private-browsing storage limits
    }
  }, [
    stage,
    theme,
    stars,
    ecoExp,
    totalCarbonGrams,
    bestArcadeScore,
    equipped,
    ownedItems,
    activeDecors,
    unlockedVisitors,
    activeVisitorId
  ]);

  // Keyboard shortcut 'H' to toggle desktop studio bar during screen recording
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') {
        if (document.activeElement?.tagName !== 'INPUT') {
          setHideStudioBar((v) => !v);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const triggerAnim = (next: 'poke' | 'jump' | 'dance', durationMs = 680) => {
    if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    setAnimState('idle');
    requestAnimationFrame(() => {
      setAnimState(next);
      animTimerRef.current = window.setTimeout(() => setAnimState('idle'), durationMs);
    });
  };

  const addBurst = (x: number, y: number, text: string) => {
    const id = burstIdRef.current++;
    setBursts((prev) => [...prev.slice(-8), { id, x, y, text }]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id));
    }, 950);
  };

  const gainProgress = useCallback(
    (expAdd: number, starAdd: number, carbonAdd: number) => {
      setStars((s) => s + starAdd);
      setTotalCarbonGrams((c) => c + carbonAdd);
      setEcoExp((prev) => {
        const next = prev + expAdd;
        if (stage === 2 && prev < 100 && next >= 100) {
          window.setTimeout(() => {
            setStage(3);
            setTheme('aurora');
            soundEngine.playFanfare();
            confetti({
              particleCount: 85,
              spread: 75,
              origin: { y: 0.55 },
              colors: ['#FFE14D', '#5BE8C1', '#FF5C8A', '#9B7BFF']
            });
            setShowEvolutionModal(true);
          }, 350);
        }
        return next;
      });
    },
    [stage]
  );

  // Hatching sequence on View 1
  const handleEggTap = () => {
    soundEngine.unlockAndStartBgm();
    const nextTap = eggTaps + 1;
    setEggTaps(nextTap);
    triggerAnim('poke', 480);

    if (nextTap < 3) {
      soundEngine.playEggTap(nextTap);
      return;
    }

    // Hatch into Stage 2 Mossy!
    soundEngine.playFanfare();
    confetti({
      particleCount: 90,
      spread: 80,
      origin: { y: 0.52 },
      colors: ['#5BE8C1', '#FFE14D', '#FF5C8A', '#FF6B35']
    });
    setStage(2);
    setView('home');
    setSpeech('咔哒！你好呀新朋友，我是你的掌心生态精灵「芽团」🌱');
    setSpeechKey((k) => k + 1);
    triggerAnim('jump', 720);
  };

  // Petting Mossy on Home Meadow
  const handlePetPoke = (e: React.MouseEvent | React.TouchEvent) => {
    soundEngine.unlockAndStartBgm();
    soundEngine.playPetPoke();
    triggerAnim('poke', 580);

    const rect = homeStageRef.current?.getBoundingClientRect();
    let bx = 180;
    let by = 240;
    if (rect && 'clientX' in e) {
      bx = e.clientX - rect.left;
      by = e.clientY - rect.top;
    }
    const icons = ['💖 +2★', '✨ 啾咪!', '🌱 -10g CO₂', '💛 软绵绵!'];
    addBurst(bx, by - 14, icons[Math.floor(Math.random() * icons.length)]);

    const lines = PET_SPEECHES.poke;
    setSpeech(lines[Math.floor(Math.random() * lines.length)]);
    setSpeechKey((k) => k + 1);
    gainProgress(5, 2, 10);
  };

  // Care Toy Buttons (Sun, Water, Music)
  const handleCareAction = (kind: 'sun' | 'water' | 'music') => {
    soundEngine.unlockAndStartBgm();
    setCareEffect(kind);
    window.setTimeout(() => setCareEffect(null), 1300);

    if (kind === 'sun') {
      soundEngine.playSparkle();
      triggerAnim('jump', 720);
      addBurst(185, 190, '☀️ 光合充能 +8 EXP');
    } else if (kind === 'water') {
      soundEngine.playWater();
      triggerAnim('poke', 600);
      addBurst(185, 190, '💧 清露补水 +8 EXP');
    } else {
      soundEngine.playSparkle();
      triggerAnim('dance', 1550);
      addBurst(185, 190, '🎵 治愈律动 +8 EXP');
    }

    const pool = PET_SPEECHES[kind];
    setSpeech(pool[Math.floor(Math.random() * pool.length)]);
    setSpeechKey((k) => k + 1);
    gainProgress(8, 3, 15);
  };

  const handleArcadeFinish = useCallback(
    (result: {
      score: number;
      starsEarned: number;
      carbonGrams: number;
      maxCombo: number;
      expEarned: number;
    }) => {
      setBestArcadeScore((b) => Math.max(b, result.score));
      gainProgress(result.expEarned, result.starsEarned, result.carbonGrams);
    },
    [gainProgress]
  );

  const handleNavSwitch = (nextView: ViewMode) => {
    soundEngine.unlockAndStartBgm();
    soundEngine.playButtonClick();
    if (nextView !== 'hatch' && stage === 1) {
      setStage(2);
    }
    setArcadeShowcaseSeed(false);
    setView(nextView);
  };

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  };

  const handleResetAll = () => {
    soundEngine.playButtonClick();
    localStorage.removeItem(STORAGE_KEY);
    setStage(1);
    setTheme('day');
    setStars(35);
    setEcoExp(24);
    setTotalCarbonGrams(120);
    setBestArcadeScore(0);
    setEquipped({ head: null, eyes: null, neck: null });
    setOwnedItems(['head-headphones', 'neck-scarf', 'decor-windmill']);
    setActiveDecors(['decor-windmill']);
    setUnlockedVisitors(['porpoise']);
    setActiveVisitorId('porpoise');
    setEggTaps(0);
    setView('hatch');
  };

  const ecoLevel = stage === 1 ? 1 : stage === 3 ? 3 + Math.floor(Math.max(0, ecoExp - 100) / 60) : 2;
  const evoPct = stage === 3 ? 100 : Math.min(100, Math.round(ecoExp));
  const currentVisitor = RARE_VISITORS.find((v) => v.id === activeVisitorId) || null;

  // Desktop Showcase Preset Jumpers (makes taking the 5 exam screenshots & demo video effortless!)
  const jumpShowcasePreset = (preset: 1 | 2 | 3 | 4 | 5) => {
    soundEngine.unlockAndStartBgm();
    soundEngine.playButtonClick();
    if (preset === 1) {
      setStage(1);
      setEggTaps(1);
      setView('hatch');
    } else if (preset === 2) {
      if (stage === 1) setStage(2);
      setTheme('day');
      setEquipped((e) => ({ ...e, head: e.head || 'head-headphones' }));
      setSpeech('软绵绵弹回去！今天也要一起收集世界的小确绿 ✨');
      setSpeechKey((k) => k + 1);
      setView('home');
    } else if (preset === 3) {
      if (stage === 1) setStage(2);
      setArcadeShowcaseSeed(true);
      setView('arcade');
    } else if (preset === 4) {
      if (stage === 1) setStage(2);
      setStudioInitialTab('album');
      setUnlockedVisitors(['porpoise', 'redpanda', 'snowleopard', 'ibis']);
      setView('studio');
    } else {
      setStage(3);
      setTheme('aurora');
      setEquipped({ head: 'head-headphones', eyes: 'eyes-heart', neck: 'neck-aura' });
      setUnlockedVisitors(['porpoise', 'redpanda', 'snowleopard', 'ibis']);
      setView('poster');
    }
  };

  return (
    <div className="app-stage">
      {/* Y2K TRANSLUCENT JELLY HANDHELD SHELL */}
      <main className="handheld-shell" aria-label="TAMA-ECO 掌心生态小精灵交互掌机">
        {/* TOP HANDHELD BEZEL */}
        <header className="shell-header">
          <div className="brand-cluster">
            <span className="led-dot" />
            <div className="brand-pill">
              TAMA<span>-ECO</span>
            </div>
          </div>

          <div className="header-stats">
            <div className="stat-chip stars" title="光合星星（可兑换潮装与召唤萌友）">
              <Star size={13} fill="#FF9F1A" color="#2A1B3D" />
              <span>{stars}</span>
            </div>
            <button
              className="icon-candy-btn"
              onClick={handleToggleMute}
              title={muted ? '开启声音与音乐' : '静音'}
              aria-label="切换音效开关"
            >
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>
        </header>

        {/* RECESSED MAIN DISPLAY SCREEN */}
        <section className="shell-screen-frame">
          {/* VIEW 1: HATCH / BOOT COVER */}
          {view === 'hatch' && (
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                backgroundImage: 'url(./assets/island-day.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '18px 16px 20px',
                overflow: 'hidden'
              }}
            >
              {/* Soft sunlight vignette */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(255,253,240,0.22) 0%, rgba(42,27,61,0.14) 100%)',
                  pointerEvents: 'none'
                }}
              />

              {/* Top Pop-Art Title Cluster */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 7
                }}
              >
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <span
                    style={{
                      padding: '3px 10px',
                      borderRadius: 999,
                      background: '#FFE14D',
                      border: '2px solid #2A1B3D',
                      fontSize: 10.5,
                      fontWeight: 900,
                      boxShadow: '0 2px 0 #2A1B3D'
                    }}
                  >
                    SERIES 01 · Y2K 生态电子宠
                  </span>
                  <span
                    style={{
                      padding: '3px 10px',
                      borderRadius: 999,
                      background: '#FF85AC',
                      color: '#FFF',
                      border: '2px solid #2A1B3D',
                      fontSize: 10.5,
                      fontWeight: 900,
                      boxShadow: '0 2px 0 #2A1B3D'
                    }}
                  >
                    低碳治愈箱庭
                  </span>
                </div>

                {/* Custom Bubbly SVG Title Logo (immune to blocked web fonts!) */}
                <svg viewBox="0 0 320 76" style={{ width: 276, height: 64, overflow: 'visible' }}>
                  <text
                    x="160"
                    y="40"
                    textAnchor="middle"
                    fill="#FFFDF7"
                    stroke="#2A1B3D"
                    strokeWidth="10"
                    strokeLinejoin="round"
                    style={{ fontSize: 38, fontWeight: 900, letterSpacing: 2 }}
                  >
                    TAMA-ECO
                  </text>
                  <text
                    x="160"
                    y="40"
                    textAnchor="middle"
                    fill="#FF6B35"
                    style={{ fontSize: 38, fontWeight: 900, letterSpacing: 2 }}
                  >
                    TAMA-ECO
                  </text>
                  <text
                    x="160"
                    y="68"
                    textAnchor="middle"
                    fill="#FFFDF7"
                    stroke="#2A1B3D"
                    strokeWidth="6"
                    strokeLinejoin="round"
                    style={{ fontSize: 17, fontWeight: 900, letterSpacing: 4 }}
                  >
                    掌心生态小精灵
                  </text>
                  <text
                    x="160"
                    y="68"
                    textAnchor="middle"
                    fill="#14B88A"
                    style={{ fontSize: 17, fontWeight: 900, letterSpacing: 4 }}
                  >
                    掌心生态小精灵
                  </text>
                </svg>
              </div>

              {/* Center Interactive Pulsing Eco-Egg */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6
                }}
              >
                <div
                  style={{
                    padding: '5px 14px',
                    borderRadius: 999,
                    background: 'rgba(255, 250, 240, 0.94)',
                    border: '2.5px solid #2A1B3D',
                    boxShadow: '0 3px 0 #2A1B3D',
                    fontSize: 12,
                    fontWeight: 900,
                    color: '#2A1B3D'
                  }}
                >
                  {eggTaps === 0
                    ? '✨ 轻敲这颗发光生态蛋（0/3）'
                    : eggTaps === 1
                      ? '💛 里面在微微心跳啦！（1/3）'
                      : '🌟 裂开一道金光！再来一下！（2/3）'}
                </div>

                <MascotDisplay
                  stage={1}
                  equipped={equipped}
                  animState={animState}
                  eggTaps={eggTaps}
                  size={215}
                  onTap={handleEggTap}
                />
              </div>

              {/* Bottom CTA Card */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 2,
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 8
                }}
              >
                <button className="pop-btn primary" style={{ width: '92%' }} onClick={handleEggTap}>
                  <Sparkles size={18} />
                  {eggTaps === 0 ? '敲醒生态蛋 · 开启声景' : `继续敲醒 (${eggTaps}/3)`}
                </button>
                <div
                  style={{
                    padding: '4px 12px',
                    borderRadius: 999,
                    background: 'rgba(42, 27, 61, 0.62)',
                    color: '#FFF9EE',
                    fontSize: 10.5,
                    fontWeight: 700
                  }}
                >
                  🎧 建议开启音量，体验治愈原创电子声景
                </div>
              </div>
            </div>
          )}

          {/* VIEW 2: HOME MEADOW DIORAMA & PETTING */}
          {view === 'home' && (
            <div
              ref={homeStageRef}
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
              }}
            >
              {/* Crossfading Day / Aurora Illustrated Meadow */}
              <img
                src="./assets/island-day.jpg"
                alt="日光浮岛箱庭"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: theme === 'day' ? 1 : 0,
                  transition: 'opacity 0.7s ease'
                }}
              />
              <img
                src="./assets/island-aurora.jpg"
                alt="极光浮岛箱庭"
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: theme === 'aurora' ? 1 : 0,
                  transition: 'opacity 0.7s ease'
                }}
              />

              {/* Care Effect Visual Overlays */}
              {careEffect === 'sun' && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'radial-gradient(circle at 50% 25%, rgba(255, 232, 110, 0.56), transparent 68%)',
                    pointerEvents: 'none',
                    zIndex: 2
                  }}
                />
              )}
              {careEffect === 'water' && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'radial-gradient(circle at 50% 40%, rgba(85, 214, 255, 0.42), transparent 68%)',
                    pointerEvents: 'none',
                    zIndex: 2
                  }}
                />
              )}

              {/* Animated Island Decor Items */}
              <MeadowDecor activeDecors={activeDecors} theme={theme} />

              {/* Top Floating Eco Vitality HUD */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 4,
                  padding: '10px 10px 0',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    background: 'rgba(255, 251, 242, 0.92)',
                    border: '2.5px solid #2A1B3D',
                    borderRadius: 18,
                    padding: '7px 11px',
                    boxShadow: '0 3px 0 #2A1B3D'
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: 4
                      }}
                    >
                      <span style={{ fontSize: 12, fontWeight: 900, color: '#2A1B3D' }}>
                        {stage === 3 ? '🌸 花环翼灵·芽团' : '🌱 呆萌芽团'} · LV.{ecoLevel}
                      </span>
                      <span style={{ fontSize: 10.5, fontWeight: 900, color: '#0FB981' }}>
                        {stage === 3 ? '终极觉醒 MAX' : `进化 ${evoPct}%`}
                      </span>
                    </div>
                    <div
                      style={{
                        height: 8,
                        borderRadius: 999,
                        background: '#EDE6F5',
                        border: '1.8px solid #2A1B3D',
                        overflow: 'hidden'
                      }}
                    >
                      <div
                        style={{
                          width: `${evoPct}%`,
                          height: '100%',
                          background:
                            stage === 3
                              ? 'linear-gradient(90deg, #FF5C8A, #FFE14D, #5BE8C1)'
                              : 'linear-gradient(90deg, #5BE8C1, #FFE14D)',
                          transition: 'width 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)'
                        }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '5px 9px',
                      borderRadius: 12,
                      background: '#E3FFF4',
                      border: '2px solid #2A1B3D',
                      textAlign: 'center',
                      lineHeight: 1.15
                    }}
                  >
                    <div style={{ fontSize: 9, fontWeight: 800, color: '#4E6B62' }}>累计减碳</div>
                    <div style={{ fontSize: 12.5, fontWeight: 900, color: '#0FB981' }}>
                      {totalCarbonGrams}g
                    </div>
                  </div>
                </div>
              </div>

              {/* Center Interactive Mascot Stage */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 4,
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  paddingBottom: 12
                }}
              >
                {/* Animated Anime Speech Bubble */}
                <div
                  key={speechKey}
                  style={{
                    position: 'relative',
                    left: '50%',
                    alignSelf: 'flex-start',
                    maxWidth: '84%',
                    background: 'rgba(255, 253, 247, 0.96)',
                    border: '2.5px solid #2A1B3D',
                    borderRadius: 18,
                    padding: '8px 14px',
                    marginBottom: 8,
                    boxShadow: '0 4px 0 #2A1B3D',
                    fontSize: 12,
                    fontWeight: 800,
                    lineHeight: 1.4,
                    color: '#2A1B3D',
                    textAlign: 'center',
                    animation: 'speechPop 0.32s cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
                  }}
                >
                  {speech}
                </div>

                {/* Main Touchable Mascot */}
                <MascotDisplay
                  stage={stage === 1 ? 2 : stage}
                  equipped={equipped}
                  animState={animState}
                  size={218}
                  onTap={handlePetPoke}
                />

                {/* Cute Rare Animal Visitor Cameo Bubble */}
                {currentVisitor && (
                  <button
                    onClick={() => {
                      soundEngine.playPetPoke();
                      setSpeech(`【${currentVisitor.name}来信】${currentVisitor.quote}`);
                      setSpeechKey((k) => k + 1);
                    }}
                    title={`${currentVisitor.name}正在小岛做客，点击打招呼`}
                    style={{
                      position: 'absolute',
                      right: 10,
                      bottom: 24,
                      background: '#FFFDF7',
                      border: '2.5px solid #2A1B3D',
                      borderRadius: 18,
                      padding: 4,
                      boxShadow: '0 4px 0 #2A1B3D',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 2,
                      animation: 'floatGentle 3.2s ease-in-out infinite'
                    }}
                  >
                    <img
                      src={currentVisitor.image}
                      alt={currentVisitor.name}
                      style={{
                        width: 50,
                        height: 50,
                        borderRadius: 13,
                        objectFit: 'cover',
                        border: '2px solid #2A1B3D',
                        display: 'block'
                      }}
                    />
                    <span style={{ fontSize: 9.5, fontWeight: 900, color: '#2A1B3D' }}>
                      {currentVisitor.name}
                    </span>
                  </button>
                )}

                {/* Hint chip */}
                <div
                  style={{
                    marginTop: -4,
                    padding: '2px 10px',
                    borderRadius: 999,
                    background: 'rgba(42, 27, 61, 0.55)',
                    color: '#FFF9EE',
                    fontSize: 10,
                    fontWeight: 700
                  }}
                >
                  👆 戳戳芽团软绵绵互动
                </div>
              </div>

              {/* Floating Touch Burst Particles */}
              {bursts.map((b) => (
                <div
                  key={b.id}
                  style={{
                    position: 'absolute',
                    left: b.x,
                    top: b.y,
                    zIndex: 20,
                    pointerEvents: 'none',
                    fontWeight: 900,
                    fontSize: 13.5,
                    color: '#FF5C8A',
                    textShadow: '0 2px 0 #FFF, 2px 0 0 #FFF, -2px 0 0 #FFF, 0 -2px 0 #FFF',
                    animation: 'floatUpFade 0.92s ease-out forwards',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {b.text}
                </div>
              ))}

              {/* Bottom In-Meadow Quick Care Action Row */}
              <div
                style={{
                  position: 'relative',
                  zIndex: 5,
                  padding: '0 10px 10px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 7
                }}
              >
                <button className="pop-btn sm" onClick={() => handleCareAction('sun')}>
                  <Sun size={14} /> 晒太阳
                </button>
                <button className="pop-btn mint sm" onClick={() => handleCareAction('water')}>
                  <Droplets size={14} /> 浇清露
                </button>
                <button className="pop-btn pink sm" onClick={() => handleCareAction('music')}>
                  <Music size={14} /> 听森乐
                </button>
              </div>
            </div>
          )}

          {/* VIEW 3: 60FPS ARCADE CARBON CATCHER */}
          {view === 'arcade' && (
            <ArcadeGame
              stage={stage === 1 ? 2 : stage}
              theme={theme}
              bestScore={bestArcadeScore}
              autoStartShowcase={arcadeShowcaseSeed}
              onFinishRound={handleArcadeFinish}
              onGoShop={() => {
                setStudioInitialTab('dress');
                setView('studio');
              }}
            />
          )}

          {/* VIEW 4: DRESS-UP SHOP & COLLECTOR ALBUM */}
          {view === 'studio' && (
            <StudioDrawer
              stage={stage}
              theme={theme}
              stars={stars}
              equipped={equipped}
              ownedItems={ownedItems}
              activeDecors={activeDecors}
              unlockedVisitors={unlockedVisitors}
              activeVisitorId={activeVisitorId}
              initialTab={studioInitialTab}
              onEquipAccessory={(slot: AccessorySlot, itemId: string | null) =>
                setEquipped((prev) => ({ ...prev, [slot]: itemId }))
              }
              onBuyAccessory={(itemId: string, slot: AccessorySlot, price: number) => {
                setStars((s) => Math.max(0, s - price));
                setOwnedItems((prev) => (prev.includes(itemId) ? prev : [...prev, itemId]));
                setEquipped((prev) => ({ ...prev, [slot]: itemId }));
              }}
              onBuyOrToggleDecor={(decorId: string) => {
                const dec = DECOR_ITEMS.find((d) => d.id === decorId);
                if (!dec) return;
                if (!ownedItems.includes(decorId)) {
                  setStars((s) => Math.max(0, s - dec.price));
                  setOwnedItems((prev) => [...prev, decorId]);
                  setActiveDecors((prev) => [...prev, decorId]);
                } else {
                  setActiveDecors((prev) =>
                    prev.includes(decorId) ? prev.filter((id) => id !== decorId) : [...prev, decorId]
                  );
                }
              }}
              onToggleTheme={(nextTheme: IslandTheme) => setTheme(nextTheme)}
              onUnlockVisitor={(visitor: RareVisitor) => {
                setStars((s) => Math.max(0, s - visitor.unlockCost));
                setUnlockedVisitors((prev) => (prev.includes(visitor.id) ? prev : [...prev, visitor.id]));
                setActiveVisitorId(visitor.id);
              }}
              onInviteVisitor={(visitorId: string | null) => setActiveVisitorId(visitorId)}
            />
          )}

          {/* VIEW 5: BLIND-BOX COLLECTOR POSTER */}
          {view === 'poster' && (
            <BlindBoxPoster
              stage={stage === 1 ? 2 : stage}
              theme={theme}
              equipped={equipped}
              totalCarbonGrams={totalCarbonGrams}
              ecoLevel={ecoLevel}
              unlockedVisitors={unlockedVisitors}
            />
          )}

          {/* EVOLUTION CELEBRATION MODAL */}
          {showEvolutionModal && (
            <div
              onClick={() => setShowEvolutionModal(false)}
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 60,
                background: 'rgba(42, 27, 61, 0.72)',
                backdropFilter: 'blur(6px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 18
              }}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                style={{
                  width: '100%',
                  background: 'linear-gradient(180deg, #FFF5DC 0%, #EEFFF9 100%)',
                  border: '3.5px solid #2A1B3D',
                  borderRadius: 28,
                  boxShadow: '0 10px 0 #2A1B3D',
                  padding: '18px 16px',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10
                }}
              >
                <span
                  style={{
                    padding: '4px 12px',
                    borderRadius: 999,
                    background: '#FF5C8A',
                    color: '#FFF',
                    border: '2px solid #2A1B3D',
                    fontSize: 11,
                    fontWeight: 900
                  }}
                >
                  ✨ 生态满格 · 终极觉醒 ✨
                </span>
                <div style={{ fontSize: 20, fontWeight: 900 }}>芽团进化为「花环翼灵」！</div>
                <MascotDisplay stage={3} equipped={equipped} size={172} interactive={false} />
                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#5B4973', lineHeight: 1.5 }}>
                  在你的悉心守护下，浮岛开启了梦幻<b>极光花海形态</b>！快去封装一张限定版盲盒手办卡吧！
                </p>
                <div style={{ display: 'flex', gap: 8, width: '100%' }}>
                  <button
                    className="pop-btn sm"
                    style={{ flex: 1 }}
                    onClick={() => setShowEvolutionModal(false)}
                  >
                    留岛互动
                  </button>
                  <button
                    className="pop-btn pink sm"
                    style={{ flex: 1.2 }}
                    onClick={() => {
                      setShowEvolutionModal(false);
                      setView('poster');
                    }}
                  >
                    <Camera size={14} /> 封装盲盒卡
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* BOTTOM PHYSICAL HANDHELD BUTTON DECK */}
        <nav className="shell-controls" aria-label="掌机功能键">
          <button
            className={`candy-nav-btn ${view === 'home' || view === 'hatch' ? 'active' : ''}`}
            onClick={() => handleNavSwitch(stage === 1 ? 'hatch' : 'home')}
          >
            <Home size={18} strokeWidth={2.6} />
            <span>箱庭撸宠</span>
          </button>

          <button
            className={`candy-nav-btn ${view === 'arcade' ? 'active' : ''}`}
            onClick={() => handleNavSwitch('arcade')}
          >
            <span className="nav-badge">HOT</span>
            <Gamepad2 size={18} strokeWidth={2.6} />
            <span>减碳街机</span>
          </button>

          <button
            className={`candy-nav-btn ${view === 'studio' ? 'active' : ''}`}
            onClick={() => handleNavSwitch('studio')}
          >
            <Wand2 size={18} strokeWidth={2.6} />
            <span>潮装图鉴</span>
          </button>

          <button
            className={`candy-nav-btn poster-btn ${view === 'poster' ? 'active' : ''}`}
            onClick={() => handleNavSwitch('poster')}
          >
            <Camera size={18} strokeWidth={2.6} />
            <span>盲盒海报</span>
          </button>
        </nav>
      </main>

      {/* DESKTOP-ONLY PRESENTATION TOOLBAR (Hidden on mobile & toggleable with 'H' key for clean screen recording) */}
      {!hideStudioBar ? (
        <aside className="desktop-studio-bar" aria-label="桌面演示辅助栏">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12.5, fontWeight: 900 }}>🎬 5 幕展示快捷切换</span>
            <button
              className="icon-candy-btn"
              style={{ width: 26, height: 26, borderRadius: 8 }}
              onClick={() => setHideStudioBar(true)}
              title="隐藏辅助栏（按 H 键可随时呼出，方便录屏）"
            >
              <EyeOff size={13} />
            </button>
          </div>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: '#6B5A82', lineHeight: 1.4 }}>
            仅电脑端显示 · 手机扫码全屏纯净运行（按 <b>H</b> 键可隐藏录屏）
          </div>

          <button className={`studio-scene-btn ${view === 'hatch' ? 'active' : ''}`} onClick={() => jumpShowcasePreset(1)}>
            <span>① 开机孵化封面</span>
            <span>🥚</span>
          </button>
          <button className={`studio-scene-btn ${view === 'home' ? 'active' : ''}`} onClick={() => jumpShowcasePreset(2)}>
            <span>② 箱庭撸宠互动</span>
            <span>🌱</span>
          </button>
          <button className={`studio-scene-btn ${view === 'arcade' ? 'active' : ''}`} onClick={() => jumpShowcasePreset(3)}>
            <span>③ 减碳街机实战</span>
            <span>🎮</span>
          </button>
          <button className={`studio-scene-btn ${view === 'studio' ? 'active' : ''}`} onClick={() => jumpShowcasePreset(4)}>
            <span>④ 潮装与萌友图鉴</span>
            <span>🐾</span>
          </button>
          <button className={`studio-scene-btn ${view === 'poster' ? 'active' : ''}`} onClick={() => jumpShowcasePreset(5)}>
            <span>⑤ 盲盒手办海报</span>
            <span>🎁</span>
          </button>

          <div style={{ height: 1, background: 'rgba(42,27,61,0.14)', margin: '2px 0' }} />

          <button
            className="studio-scene-btn"
            onClick={() => {
              soundEngine.playSparkle();
              const nextStage: EvolutionStage = stage === 3 ? 2 : 3;
              setStage(nextStage);
              setTheme(nextStage === 3 ? 'aurora' : 'day');
              if (view === 'hatch') setView('home');
            }}
          >
            <span>{stage === 3 ? '切换回 呆萌芽团' : '✨ 预览 终极花环翼灵'}</span>
            <span>🌸</span>
          </button>

          <button className="studio-scene-btn" onClick={handleResetAll}>
            <span>重置初始体验</span>
            <RotateCcw size={13} />
          </button>
        </aside>
      ) : (
        <button
          onClick={() => setHideStudioBar(false)}
          title="显示演示切换栏 (H)"
          style={{
            position: 'fixed',
            right: 16,
            bottom: 16,
            display: 'none',
            padding: '8px 12px',
            borderRadius: 999,
            border: '2px solid #2A1B3D',
            background: 'rgba(255,253,247,0.86)',
            fontWeight: 800,
            fontSize: 11,
            cursor: 'pointer',
            zIndex: 40
          }}
        >
          <Eye size={13} /> 演示栏
        </button>
      )}
    </div>
  );
}

export default App;
