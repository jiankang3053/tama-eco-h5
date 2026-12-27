import React, { useEffect, useRef, useState } from 'react';
import { Flame, Play, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import type { EvolutionStage, IslandTheme } from '../data/gameData';
import { soundEngine } from '../audio/soundEngine';

interface ArcadeGameProps {
  stage: EvolutionStage;
  theme: IslandTheme;
  bestScore: number;
  autoStartShowcase?: boolean;
  onFinishRound: (result: {
    score: number;
    starsEarned: number;
    carbonGrams: number;
    maxCombo: number;
    expEarned: number;
  }) => void;
  onGoShop: () => void;
}

type ItemKind = 'sun' | 'drop' | 'clover' | 'smog' | 'plastic';

interface FallingItem {
  id: number;
  kind: ItemKind;
  x: number;
  y: number;
  vy: number;
  radius: number;
  rot: number;
  vrot: number;
  wobblePhase: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  scale: number;
  life: number;
}

const ROUND_SECONDS = 25;

export const ArcadeGame: React.FC<ArcadeGameProps> = ({
  stage,
  theme,
  bestScore,
  autoStartShowcase = false,
  onFinishRound,
  onGoShop
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = useState<'ready' | 'playing' | 'summary'>(
    autoStartShowcase ? 'playing' : 'ready'
  );
  const [hud, setHud] = useState({
    score: 0,
    combo: 0,
    maxCombo: 0,
    timeLeft: ROUND_SECONDS,
    fever: 0,
    isFever: false,
    starsEarned: 0,
    carbonGrams: 0
  });

  // Mutable live game refs for 60fps Canvas loop
  const stateRef = useRef({
    running: false,
    playerX: 0.5, // normalized 0..1
    targetX: 0.5,
    vx: 0,
    squashX: 1,
    squashY: 1,
    dizzyTimer: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    stars: 0,
    carbon: 0,
    fever: 0,
    feverTimeLeft: 0,
    timeLeft: ROUND_SECONDS,
    spawnTimer: 0,
    items: [] as FallingItem[],
    particles: [] as Particle[],
    texts: [] as FloatingText[],
    nextId: 1,
    keys: { left: false, right: false }
  });

  const mascotImgRef = useRef<HTMLImageElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const m = new Image();
    m.src = stage === 3 ? './assets/mossy-stage3.png' : './assets/mossy-stage2.png';
    mascotImgRef.current = m;
  }, [stage]);

  useEffect(() => {
    const b = new Image();
    b.src = theme === 'aurora' ? './assets/island-aurora.jpg' : './assets/island-day.jpg';
    bgImgRef.current = b;
  }, [theme]);

  useEffect(() => {
    soundEngine.setMode('arcade');
    return () => {
      soundEngine.setMode('cozy');
    };
  }, []);

  const resetAndStart = (seedShowcaseItems = false) => {
    soundEngine.unlockAndStartBgm();
    soundEngine.playButtonClick();
    const s = stateRef.current;
    s.running = true;
    s.playerX = 0.5;
    s.targetX = 0.5;
    s.vx = 0;
    s.squashX = 1;
    s.squashY = 1;
    s.dizzyTimer = 0;
    s.score = seedShowcaseItems ? 380 : 0;
    s.combo = seedShowcaseItems ? 8 : 0;
    s.maxCombo = seedShowcaseItems ? 8 : 0;
    s.stars = seedShowcaseItems ? 24 : 0;
    s.carbon = seedShowcaseItems ? 145 : 0;
    s.fever = seedShowcaseItems ? 78 : 0;
    s.feverTimeLeft = 0;
    s.timeLeft = seedShowcaseItems ? 18.4 : ROUND_SECONDS;
    s.spawnTimer = 0.12;
    s.items = seedShowcaseItems
      ? [
          { id: 101, kind: 'sun', x: 0.24, y: 0.24, vy: 0.27, radius: 22, rot: 0.2, vrot: 1.2, wobblePhase: 0 },
          { id: 102, kind: 'clover', x: 0.52, y: 0.34, vy: 0.29, radius: 22, rot: -0.2, vrot: 1.6, wobblePhase: 1.1 },
          { id: 103, kind: 'drop', x: 0.74, y: 0.2, vy: 0.28, radius: 20, rot: 0, vrot: 0.4, wobblePhase: 2.2 },
          { id: 104, kind: 'smog', x: 0.82, y: 0.47, vy: 0.26, radius: 23, rot: 0.1, vrot: -0.7, wobblePhase: 0.6 },
          { id: 105, kind: 'sun', x: 0.36, y: 0.55, vy: 0.27, radius: 22, rot: 0.4, vrot: 1.0, wobblePhase: 3.1 }
        ]
      : [];
    s.particles = [];
    s.texts = seedShowcaseItems
      ? [{ x: 0.52, y: 0.64, text: 'COMBO x8! +30', color: '#FF6B35', scale: 1.15, life: 1.2 }]
      : [];

    setHud({
      score: s.score,
      combo: s.combo,
      maxCombo: s.maxCombo,
      timeLeft: s.timeLeft,
      fever: s.fever,
      isFever: false,
      starsEarned: s.stars,
      carbonGrams: s.carbon
    });
    setPhase('playing');
  };

  useEffect(() => {
    if (autoStartShowcase) {
      resetAndStart(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartShowcase]);

  // Keyboard support for desktop testing & recording
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') stateRef.current.keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') stateRef.current.keys.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') stateRef.current.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') stateRef.current.keys.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main 60fps Canvas Loop
  useEffect(() => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();
    let hudSyncAccum = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnParticles = (nx: number, ny: number, color: string, count = 10) => {
      const s = stateRef.current;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const spd = 0.08 + Math.random() * 0.24;
        s.particles.push({
          x: nx,
          y: ny,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 0.08,
          size: 4 + Math.random() * 5,
          color,
          life: 0.55 + Math.random() * 0.25,
          maxLife: 0.75
        });
      }
    };

    const drawItem = (item: FallingItem, w: number, h: number, isFever: boolean) => {
      const px = item.x * w;
      const py = item.y * h;
      const r = item.radius;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(item.rot);

      const effectiveKind: ItemKind =
        isFever && (item.kind === 'smog' || item.kind === 'plastic') ? 'sun' : item.kind;

      if (effectiveKind === 'sun') {
        // Glossy Golden Sun Bubble
        const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.45);
        glow.addColorStop(0, 'rgba(255, 225, 77, 0.85)');
        glow.addColorStop(1, 'rgba(255, 225, 77, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
        ctx.fill();

        // Sun rays
        ctx.strokeStyle = '#FF9F1A';
        ctx.lineWidth = 3;
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (r * 0.75), Math.sin(a) * (r * 0.75));
          ctx.lineTo(Math.cos(a) * (r * 1.08), Math.sin(a) * (r * 1.08));
          ctx.stroke();
        }
        ctx.fillStyle = '#FFE14D';
        ctx.strokeStyle = '#2A1B3D';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Cute happy face on sun
        ctx.fillStyle = '#2A1B3D';
        ctx.beginPath();
        ctx.arc(-5, -2, 2.2, 0, Math.PI * 2);
        ctx.arc(5, -2, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 1, 4, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
      } else if (effectiveKind === 'drop') {
        // Sparkling Aqua Dewdrop
        ctx.fillStyle = '#55D6FF';
        ctx.strokeStyle = '#2A1B3D';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.95);
        ctx.bezierCurveTo(r * 0.95, -r * 0.1, r * 0.85, r * 0.9, 0, r * 0.9);
        ctx.bezierCurveTo(-r * 0.85, r * 0.9, -r * 0.95, -r * 0.1, 0, -r * 0.95);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(-5, 1, 3.5, 6, -0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (effectiveKind === 'clover') {
        // Lucky 4-leaf Clover
        ctx.fillStyle = '#47E5A8';
        ctx.strokeStyle = '#2A1B3D';
        ctx.lineWidth = 2.4;
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
          ctx.beginPath();
          ctx.arc(0, -8, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = '#FFE14D';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (effectiveKind === 'smog') {
        // Cheeky Grumpy Carbon Smog Cloud (clean unified silhouette with zero inner crossing strokes)
        const puffs: [number, number, number][] = [
          [-12, 4, 11.5],
          [12, 4, 11.5],
          [-5, -6, 12.5],
          [7, -5, 11.5],
          [0, 6, 12]
        ];
        ctx.fillStyle = '#2A1B3D';
        puffs.forEach(([cx, cy, pr]) => {
          ctx.beginPath();
          ctx.arc(cx, cy, pr + 2.8, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#5D5073';
        puffs.forEach(([cx, cy, pr]) => {
          ctx.beginPath();
          ctx.arc(cx, cy, pr, 0, Math.PI * 2);
          ctx.fill();
        });
        // Cheeky grumpy eyes
        ctx.fillStyle = '#FF6B8B';
        ctx.beginPath();
        ctx.arc(-6, 2, 2.9, 0, Math.PI * 2);
        ctx.arc(6, 2, 2.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFF9EE';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-10, -4);
        ctx.lineTo(-3, -1);
        ctx.moveTo(10, -4);
        ctx.lineTo(3, -1);
        ctx.stroke();
      } else {
        // Floating Plastic Bag Monster
        ctx.fillStyle = '#D5D8F0';
        ctx.strokeStyle = '#2A1B3D';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(-14, -10, 28, 24, 7);
        ctx.fill();
        ctx.stroke();
        // Handles
        ctx.beginPath();
        ctx.arc(-7, -10, 5, Math.PI, 0);
        ctx.arc(7, -10, 5, Math.PI, 0);
        ctx.stroke();
        // Dizzy X eyes
        ctx.strokeStyle = '#FF5C8A';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-8, -1);
        ctx.lineTo(-3, 4);
        ctx.moveTo(-3, -1);
        ctx.lineTo(-8, 4);
        ctx.moveTo(3, -1);
        ctx.lineTo(8, 4);
        ctx.moveTo(8, -1);
        ctx.lineTo(3, 4);
        ctx.stroke();
      }
      ctx.restore();
    };

    const tick = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      const s = stateRef.current;
      if (!s.running) return;

      const rect = container.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      // Timer & Fever countdown
      s.timeLeft = Math.max(0, s.timeLeft - dt);
      if (s.feverTimeLeft > 0) {
        s.feverTimeLeft = Math.max(0, s.feverTimeLeft - dt);
        s.fever = (s.feverTimeLeft / 5.2) * 100;
      }
      const isFever = s.feverTimeLeft > 0;

      if (s.timeLeft <= 0) {
        s.running = false;
        soundEngine.playFanfare();
        const result = {
          score: s.score,
          starsEarned: Math.max(8, s.stars),
          carbonGrams: Math.max(30, s.carbon),
          maxCombo: s.maxCombo,
          expEarned: Math.min(60, Math.max(18, Math.round(s.score / 12)))
        };
        setHud({
          score: s.score,
          combo: s.combo,
          maxCombo: s.maxCombo,
          timeLeft: 0,
          fever: 0,
          isFever: false,
          starsEarned: result.starsEarned,
          carbonGrams: result.carbonGrams
        });
        setPhase('summary');
        onFinishRound(result);
        return;
      }

      // Keyboard movement updates targetX
      if (s.keys.left) s.targetX = Math.max(0.11, s.targetX - dt * 0.95);
      if (s.keys.right) s.targetX = Math.min(0.89, s.targetX + dt * 0.95);

      // Smooth spring movement for Mossy
      const prevX = s.playerX;
      s.playerX += (s.targetX - s.playerX) * Math.min(1, dt * 16);
      s.vx = (s.playerX - prevX) / Math.max(dt, 0.001);

      // Recover squash-stretch back toward 1
      s.squashX += (1 - s.squashX) * Math.min(1, dt * 11);
      s.squashY += (1 - s.squashY) * Math.min(1, dt * 11);
      if (s.dizzyTimer > 0) s.dizzyTimer = Math.max(0, s.dizzyTimer - dt);

      // Spawn falling items
      s.spawnTimer -= dt;
      if (s.spawnTimer <= 0) {
        s.spawnTimer = isFever ? 0.22 : 0.42 - (1 - s.timeLeft / ROUND_SECONDS) * 0.12;
        const roll = Math.random();
        let kind: ItemKind = 'sun';
        if (isFever) {
          kind = roll < 0.5 ? 'sun' : roll < 0.8 ? 'clover' : 'drop';
        } else if (roll < 0.36) kind = 'sun';
        else if (roll < 0.58) kind = 'drop';
        else if (roll < 0.72) kind = 'clover';
        else if (roll < 0.88) kind = 'smog';
        else kind = 'plastic';

        s.items.push({
          id: s.nextId++,
          kind,
          x: 0.12 + Math.random() * 0.76,
          y: -0.06,
          vy: (0.28 + Math.random() * 0.16) * (isFever ? 1.18 : 1),
          radius: kind === 'smog' ? 23 : 21,
          rot: (Math.random() - 0.5) * 0.6,
          vrot: (Math.random() - 0.5) * 2.2,
          wobblePhase: Math.random() * Math.PI * 2
        });
      }

      // Player hitbox
      const playerY = 0.83;
      const catchRadiusX = 52 / w;
      const catchRadiusY = 48 / h;

      // Update items & collisions
      for (let i = s.items.length - 1; i >= 0; i--) {
        const it = s.items[i];
        it.y += it.vy * dt;
        it.rot += it.vrot * dt;
        it.x += Math.sin(ts * 0.003 + it.wobblePhase) * 0.03 * dt;

        if (Math.abs(it.x - s.playerX) < catchRadiusX && Math.abs(it.y - playerY) < catchRadiusY) {
          const isHazard = !isFever && (it.kind === 'smog' || it.kind === 'plastic');
          if (isHazard) {
            s.combo = 0;
            s.dizzyTimer = 0.45;
            s.squashX = 1.28;
            s.squashY = 0.74;
            soundEngine.playBonk();
            spawnParticles(it.x, it.y, '#6B5E82', 10);
            s.texts.push({
              x: it.x,
              y: it.y - 0.04,
              text: '哎呀! 小乌云',
              color: '#574B6B',
              scale: 1,
              life: 0.75
            });
          } else {
            s.combo += 1;
            if (s.combo > s.maxCombo) s.maxCombo = s.combo;
            const mult = isFever ? 2 : 1;
            const pts = (it.kind === 'clover' ? 35 : it.kind === 'drop' ? 20 : 15) * mult;
            const starGain = (it.kind === 'clover' ? 4 : it.kind === 'drop' ? 3 : 2) * mult;
            s.score += pts;
            s.stars += starGain;
            s.carbon += it.kind === 'clover' ? 24 : 14;
            s.squashX = 0.84;
            s.squashY = 1.2;

            if (!isFever) {
              s.fever = Math.min(100, s.fever + (it.kind === 'clover' ? 22 : 11));
              if (s.fever >= 100) {
                s.feverTimeLeft = 5.2;
                soundEngine.playFanfare();
                s.texts.push({
                  x: 0.5,
                  y: 0.45,
                  text: '✨ 光合暴走 FEVER! ✨',
                  color: '#FF5C8A',
                  scale: 1.35,
                  life: 1.25
                });
              } else {
                soundEngine.playCatch(s.combo, it.kind === 'clover');
              }
            } else {
              soundEngine.playCatch(s.combo, true);
            }

            const pColor =
              it.kind === 'clover' ? '#47E5A8' : it.kind === 'drop' ? '#55D6FF' : '#FFE14D';
            spawnParticles(it.x, it.y, pColor, it.kind === 'clover' ? 14 : 9);
            s.texts.push({
              x: it.x,
              y: it.y - 0.04,
              text: s.combo >= 3 ? `COMBO x${s.combo}! +${pts}` : `+${pts}`,
              color: s.combo >= 5 ? '#FF6B35' : '#2A1B3D',
              scale: s.combo >= 5 ? 1.15 : 0.96,
              life: 0.8
            });
          }
          s.items.splice(i, 1);
          continue;
        }

        if (it.y > 1.08) {
          s.items.splice(i, 1);
        }
      }

      // Update particles & texts
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 0.45 * dt;
        p.life -= dt;
        if (p.life <= 0) s.particles.splice(i, 1);
      }
      for (let i = s.texts.length - 1; i >= 0; i--) {
        const t = s.texts[i];
        t.y -= 0.08 * dt;
        t.life -= dt;
        if (t.life <= 0) s.texts.splice(i, 1);
      }

      // --- RENDER ---
      ctx.clearRect(0, 0, w, h);

      // Background illustration cover
      if (bgImgRef.current && bgImgRef.current.complete) {
        const img = bgImgRef.current;
        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        ctx.fillStyle = '#B9F6E8';
        ctx.fillRect(0, 0, w, h);
      }

      // Fever rainbow frame glow & speed lines
      if (isFever) {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, 'rgba(255, 225, 77, 0.28)');
        grad.addColorStop(0.5, 'rgba(255, 92, 138, 0.24)');
        grad.addColorStop(1, 'rgba(91, 232, 193, 0.28)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 8; i++) {
          const lx = ((i * 53 + ts * 0.08) % (w + 40)) - 20;
          const ly = ((i * 97 + ts * 0.45) % h);
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx, ly + 36);
          ctx.stroke();
        }
      }

      // Draw falling items
      for (const it of s.items) {
        drawItem(it, w, h, isFever);
      }

      // Draw Mossy catcher with tilt + squash/stretch
      const mx = s.playerX * w;
      const my = playerY * h;
      const spriteSize = Math.min(118, w * 0.31);

      // Contact shadow
      ctx.fillStyle = 'rgba(42, 27, 61, 0.22)';
      ctx.beginPath();
      ctx.ellipse(mx, my + spriteSize * 0.37, spriteSize * 0.32, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(mx, my);
      const tilt = Math.max(-0.22, Math.min(0.22, s.vx * 0.14));
      ctx.rotate(s.dizzyTimer > 0 ? Math.sin(ts * 0.04) * 0.18 : tilt);
      ctx.scale(s.squashX, s.squashY);

      if (mascotImgRef.current && mascotImgRef.current.complete) {
        ctx.drawImage(
          mascotImgRef.current,
          -spriteSize / 2,
          -spriteSize / 2,
          spriteSize,
          spriteSize
        );
      }
      ctx.restore();

      // Particles
      for (const p of s.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = '#2A1B3D';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Floating Pop-Art Combo Texts
      for (const ft of s.texts) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, ft.life * 2.2);
        ctx.font = `900 ${Math.round(19 * ft.scale)}px "PingFang SC", "Microsoft YaHei", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#FFFFFF';
        ctx.strokeText(ft.text, ft.x * w, ft.y * h);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x * w, ft.y * h);
        ctx.restore();
      }

      // Sync React HUD at ~12fps to keep React lightweight
      hudSyncAccum += dt;
      if (hudSyncAccum >= 0.08) {
        hudSyncAccum = 0;
        setHud({
          score: s.score,
          combo: s.combo,
          maxCombo: s.maxCombo,
          timeLeft: s.timeLeft,
          fever: s.fever,
          isFever,
          starsEarned: s.stars,
          carbonGrams: s.carbon
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [phase, onFinishRound]);

  const updatePointerX = (clientX: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const norm = (clientX - rect.left) / rect.width;
    stateRef.current.targetX = Math.max(0.11, Math.min(0.89, norm));
  };

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        touchAction: 'none'
      }}
      onPointerDown={(e) => {
        if (phase === 'playing') updatePointerX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (phase === 'playing' && (e.buttons > 0 || e.pointerType === 'touch')) {
          updatePointerX(e.clientX);
        }
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: phase === 'playing' ? 'block' : 'none'
        }}
      />

      {/* Playing HUD */}
      {phase === 'playing' && (
        <div
          style={{
            position: 'absolute',
            top: 10,
            left: 10,
            right: 10,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            pointerEvents: 'none',
            zIndex: 4
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
            <div
              style={{
                padding: '5px 12px',
                borderRadius: 999,
                background: 'rgba(255,249,238,0.94)',
                border: '2.5px solid #2A1B3D',
                boxShadow: '0 3px 0 #2A1B3D',
                fontWeight: 900,
                fontSize: 14
              }}
            >
              得分 <span style={{ color: '#FF6B35', fontSize: 16 }}>{hud.score}</span>
            </div>

            {hud.combo >= 2 && (
              <div
                style={{
                  padding: '4px 11px',
                  borderRadius: 999,
                  background: hud.isFever ? '#FF5C8A' : '#FFE14D',
                  color: hud.isFever ? '#FFF' : '#2A1B3D',
                  border: '2.5px solid #2A1B3D',
                  boxShadow: '0 3px 0 #2A1B3D',
                  fontWeight: 900,
                  fontSize: 12,
                  transform: 'rotate(-3deg)'
                }}
              >
                {hud.isFever ? '🌈 光合暴走!' : `COMBO x${hud.combo}!`}
              </div>
            )}

            <div
              style={{
                padding: '5px 11px',
                borderRadius: 999,
                background: hud.timeLeft <= 5 ? '#FF5C8A' : 'rgba(255,249,238,0.94)',
                color: hud.timeLeft <= 5 ? '#FFF' : '#2A1B3D',
                border: '2.5px solid #2A1B3D',
                boxShadow: '0 3px 0 #2A1B3D',
                fontWeight: 900,
                fontSize: 13
              }}
            >
              ⏱ {Math.ceil(hud.timeLeft)}s
            </div>
          </div>

          {/* Fever Gauge Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(255,249,238,0.88)',
              padding: '4px 9px',
              borderRadius: 999,
              border: '2px solid #2A1B3D'
            }}
          >
            <Flame size={14} color="#FF6B35" fill="#FF6B35" />
            <span style={{ fontSize: 10, fontWeight: 900 }}>光合能量</span>
            <div
              style={{
                flex: 1,
                height: 9,
                borderRadius: 999,
                background: '#EDE6F5',
                border: '1.8px solid #2A1B3D',
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  width: `${Math.min(100, hud.fever)}%`,
                  height: '100%',
                  background: hud.isFever
                    ? 'linear-gradient(90deg, #FFE14D, #FF5C8A, #55D6FF, #5BE8C1)'
                    : 'linear-gradient(90deg, #5BE8C1, #FFE14D, #FF6B35)',
                  transition: 'width 0.1s linear'
                }}
              />
            </div>
            <span style={{ fontSize: 10, fontWeight: 900, color: '#0FB981' }}>
              -{hud.carbonGrams}g CO₂
            </span>
          </div>
        </div>
      )}

      {/* Ready Screen */}
      {phase === 'ready' && (
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            backgroundImage: `url(${theme === 'aurora' ? './assets/island-aurora.jpg' : './assets/island-day.jpg'})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 18
          }}
        >
          <div
            style={{
              width: '100%',
              background: 'rgba(255, 250, 240, 0.94)',
              border: '3px solid #2A1B3D',
              borderRadius: 26,
              boxShadow: '0 8px 0 #2A1B3D',
              padding: '20px 18px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '4px 12px',
                borderRadius: 999,
                background: '#FFE14D',
                border: '2px solid #2A1B3D',
                fontSize: 11,
                fontWeight: 900
              }}
            >
              <Sparkles size={13} /> 25 秒快节奏街机挑战
            </div>

            <div style={{ fontSize: 22, fontWeight: 900, lineHeight: 1.2 }}>
              减碳大作战！
            </div>

            <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: '#5B4973', fontWeight: 700 }}>
              左右滑动屏幕控制芽团接住 <b style={{ color: '#FF6B35' }}>☀️阳光 / 💧清露 / 🍀四叶草</b>，
              躲开调皮的 <b style={{ color: '#574B6B' }}>☁️碳排小乌云</b>！攒满能量触发彩虹暴走双倍爆星！
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 8,
                width: '100%',
                background: '#F4FBF8',
                border: '2px dashed #2A1B3D',
                borderRadius: 16,
                padding: 10,
                fontSize: 11.5,
                fontWeight: 800
              }}
            >
              <div>🏆 历史最高：<span style={{ color: '#FF6B35' }}>{bestScore}</span></div>
              <div>⭐ 奖励：光合星星 & 成长值</div>
            </div>

            <button className="pop-btn primary" style={{ width: '100%' }} onClick={() => resetAndStart(false)}>
              <Play size={18} fill="#FFF" /> 立刻开玩！
            </button>
          </div>
        </div>
      )}

      {/* Round Summary Modal */}
      {phase === 'summary' && (
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            backgroundImage: `url(${theme === 'aurora' ? './assets/island-aurora.jpg' : './assets/island-day.jpg'})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 18
          }}
        >
          <div
            style={{
              width: '100%',
              background: 'rgba(255, 250, 240, 0.96)',
              border: '3px solid #2A1B3D',
              borderRadius: 26,
              boxShadow: '0 8px 0 #2A1B3D',
              padding: '20px 16px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12
            }}
          >
            <div
              style={{
                width: 52,
                height: 52,
                borderRadius: 18,
                background: '#FFE14D',
                border: '3px solid #2A1B3D',
                boxShadow: '0 4px 0 #2A1B3D',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Trophy size={26} color="#2A1B3D" />
            </div>

            <div>
              <div style={{ fontSize: 20, fontWeight: 900 }}>减碳大成功！</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#5B4973', marginTop: 2 }}>
                小岛空气变得香甜透亮啦 ✨
              </div>
            </div>

            <div
              style={{
                width: '100%',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 8
              }}
            >
              <div style={{ background: '#FFF5C0', border: '2px solid #2A1B3D', borderRadius: 14, padding: '9px 6px' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#5B4973' }}>本局得分</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#FF6B35' }}>{hud.score}</div>
              </div>
              <div style={{ background: '#E2FFF4', border: '2px solid #2A1B3D', borderRadius: 14, padding: '9px 6px' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#5B4973' }}>吸收碳足迹</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#0FB981' }}>{hud.carbonGrams}g</div>
              </div>
              <div style={{ background: '#FFE5EE', border: '2px solid #2A1B3D', borderRadius: 14, padding: '9px 6px' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#5B4973' }}>最高连击</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#FF5C8A' }}>x{hud.maxCombo}</div>
              </div>
              <div style={{ background: '#EFEAFF', border: '2px solid #2A1B3D', borderRadius: 14, padding: '9px 6px' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#5B4973' }}>获得光合星</div>
                <div style={{ fontSize: 18, fontWeight: 900, color: '#7C5CFF' }}>+{hud.starsEarned} ★</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, width: '100%', marginTop: 2 }}>
              <button className="pop-btn sm" style={{ flex: 1 }} onClick={() => resetAndStart(false)}>
                <RotateCcw size={15} /> 再来一局
              </button>
              <button className="pop-btn primary sm" style={{ flex: 1.2 }} onClick={onGoShop}>
                <Sparkles size={15} /> 去换潮装
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
