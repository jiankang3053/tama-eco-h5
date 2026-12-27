import React, { useEffect, useMemo, useState } from 'react';
import { Download, RefreshCw, Sparkles } from 'lucide-react';
import {
  BOX_STYLES,
  POSTER_MOTTOS,
  RARE_VISITORS
} from '../data/gameData';
import type {
  BoxStyleId,
  EvolutionStage,
  IslandTheme
} from '../data/gameData';
import type { EquippedAccessories } from './MascotDisplay';
import { soundEngine } from '../audio/soundEngine';

interface BlindBoxPosterProps {
  stage: EvolutionStage;
  theme: IslandTheme;
  equipped: EquippedAccessories;
  totalCarbonGrams: number;
  ecoLevel: number;
  unlockedVisitors: string[];
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Draws Mossy's equipped accessories onto the high-res 1080x1620 poster canvas
 * using the exact same normalized 0..200 coordinate grid as MascotDisplay!
 */
function drawCanvasAccessories(
  ctx: CanvasRenderingContext2D,
  equipped: EquippedAccessories,
  stage: EvolutionStage,
  boxX: number,
  boxY: number,
  boxSize: number
) {
  const s = boxSize / 200;
  const isStage3 = stage === 3;
  ctx.save();
  ctx.translate(boxX, boxY);
  ctx.scale(s, s);

  if (equipped.neck === 'neck-aura') {
    ctx.save();
    ctx.strokeStyle = '#FF79B0';
    ctx.lineWidth = 4.5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.ellipse(100, 104, 78, 76, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (equipped.neck === 'neck-scarf') {
    ctx.save();
    if (isStage3) ctx.translate(0, 6);
    ctx.fillStyle = '#FF793F';
    ctx.strokeStyle = '#2A1B3D';
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(57, 109);
    ctx.quadraticCurveTo(100, 127, 143, 109);
    ctx.quadraticCurveTo(146, 119, 138, 124);
    ctx.quadraticCurveTo(100, 139, 62, 124);
    ctx.quadraticCurveTo(54, 119, 57, 109);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FF6B35';
    ctx.beginPath();
    ctx.moveTo(118, 123);
    ctx.lineTo(133, 121);
    ctx.lineTo(140, 144);
    ctx.quadraticCurveTo(132, 149, 123, 144);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (equipped.neck === 'neck-camera') {
    ctx.save();
    if (isStage3) ctx.translate(0, 8);
    ctx.strokeStyle = '#2A1B3D';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(66, 112);
    ctx.quadraticCurveTo(100, 136, 134, 112);
    ctx.stroke();

    ctx.translate(84, 121);
    ctx.fillStyle = '#4BE3B5';
    ctx.lineWidth = 2.8;
    drawRoundedRect(ctx, 0, 3, 32, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFF9EE';
    ctx.beginPath();
    ctx.arc(17, 14, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3B2A54';
    ctx.beginPath();
    ctx.arc(17, 14, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (equipped.eyes === 'eyes-heart') {
    ctx.save();
    ctx.strokeStyle = '#2A1B3D';
    ctx.lineWidth = 3;
    ctx.fillStyle = 'rgba(255, 92, 138, 0.75)';
    [79, 121].forEach((cx) => {
      ctx.beginPath();
      ctx.moveTo(cx, 101);
      ctx.bezierCurveTo(cx - 14, 92, cx - 17, 79, cx - 8, 76);
      ctx.bezierCurveTo(cx - 3, 74, cx, 79, cx, 81);
      ctx.bezierCurveTo(cx, 79, cx + 3, 74, cx + 8, 76);
      ctx.bezierCurveTo(cx + 17, 79, cx + 14, 92, cx, 101);
      ctx.fill();
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(93, 88);
    ctx.quadraticCurveTo(100, 84, 107, 88);
    ctx.stroke();
    ctx.restore();
  }

  if (equipped.eyes === 'eyes-star') {
    ctx.save();
    const grad = ctx.createLinearGradient(59, 80, 141, 100);
    grad.addColorStop(0, 'rgba(56, 239, 215, 0.9)');
    grad.addColorStop(0.55, 'rgba(108, 92, 231, 0.88)');
    grad.addColorStop(1, 'rgba(255, 92, 138, 0.9)');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#2A1B3D';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(59, 83);
    ctx.quadraticCurveTo(100, 76, 141, 83);
    ctx.lineTo(137, 97);
    ctx.quadraticCurveTo(122, 103, 106, 96);
    ctx.lineTo(100, 92);
    ctx.lineTo(94, 96);
    ctx.quadraticCurveTo(78, 103, 63, 97);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (equipped.eyes === 'eyes-round') {
    ctx.save();
    ctx.strokeStyle = '#5B3FD9';
    ctx.lineWidth = 3.2;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    [79, 121].forEach((cx) => {
      ctx.beginPath();
      ctx.arc(cx, 89, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(93, 88);
    ctx.quadraticCurveTo(100, 84, 107, 88);
    ctx.stroke();
    ctx.restore();
  }

  if (equipped.head === 'head-headphones') {
    ctx.save();
    if (isStage3) ctx.translate(0, -4);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#2A1B3D';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(49, 85);
    ctx.bezierCurveTo(48, 40, 152, 40, 151, 85);
    ctx.stroke();
    ctx.strokeStyle = '#FF6B35';
    ctx.lineWidth = 6.5;
    ctx.stroke();

    ctx.fillStyle = '#FF6B35';
    ctx.strokeStyle = '#2A1B3D';
    ctx.lineWidth = 3.2;
    drawRoundedRect(ctx, 38, 74, 18, 30, 9);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(ctx, 144, 74, 18, 30, 9);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (equipped.head === 'head-strawhat') {
    ctx.save();
    ctx.translate(100, isStage3 ? 44 : 52);
    ctx.rotate(-0.1);
    ctx.translate(-100, -54);
    ctx.fillStyle = '#FFE082';
    ctx.strokeStyle = '#2A1B3D';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(100, 60, 52, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFD166';
    ctx.beginPath();
    ctx.moveTo(66, 59);
    ctx.bezierCurveTo(68, 35, 132, 35, 134, 59);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FF5C8A';
    ctx.beginPath();
    ctx.moveTo(67, 54);
    ctx.quadraticCurveTo(100, 62, 133, 54);
    ctx.lineTo(134, 60);
    ctx.quadraticCurveTo(100, 67, 66, 60);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (equipped.head === 'head-crown') {
    ctx.save();
    ctx.translate(0, isStage3 ? -16 : -4);
    ctx.fillStyle = '#FFE14D';
    ctx.strokeStyle = '#2A1B3D';
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(72, 58);
    ctx.lineTo(67, 34);
    ctx.lineTo(86, 46);
    ctx.lineTo(100, 28);
    ctx.lineTo(114, 46);
    ctx.lineTo(133, 34);
    ctx.lineTo(128, 58);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  if (equipped.head === 'head-ribbon') {
    ctx.save();
    ctx.translate(122, isStage3 ? 50 : 58);
    ctx.rotate(0.24);
    ctx.fillStyle = '#FF5C8A';
    ctx.strokeStyle = '#2A1B3D';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-12, 0, 12, 9, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(12, 0, 12, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFE14D';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export const BlindBoxPoster: React.FC<BlindBoxPosterProps> = ({
  stage,
  theme,
  equipped,
  totalCarbonGrams,
  ecoLevel,
  unlockedVisitors
}) => {
  const [nickname, setNickname] = useState('森系主理人');
  const [boxStyle, setBoxStyle] = useState<BoxStyleId>(theme === 'aurora' ? 'aurora' : 'mint');
  const [mottoIdx, setMottoIdx] = useState(0);
  const [posterUrl, setPosterUrl] = useState<string>('');
  const [rendering, setRendering] = useState(true);

  const serialNo = useMemo(() => {
    const code = 202700 + ((totalCarbonGrams * 7 + ecoLevel * 31) % 8999);
    return `NO. ECO-${code}`;
  }, [totalCarbonGrams, ecoLevel]);

  useEffect(() => {
    let cancelled = false;

    const renderPoster = async () => {
      setRendering(true);
      try {
        const W = 1080;
        const H = 1560;
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const style = BOX_STYLES[boxStyle];
        const bgSrc =
          boxStyle === 'aurora' || theme === 'aurora' ? './assets/island-aurora.jpg' : './assets/island-day.jpg';
        const mascotSrc = stage === 3 ? './assets/mossy-stage3.png' : './assets/mossy-stage2.png';

        const [bgImg, mascotImg, ...visitorImgs] = await Promise.all([
          loadImage(bgSrc),
          loadImage(mascotSrc),
          ...RARE_VISITORS.filter((v) => unlockedVisitors.includes(v.id)).map((v) =>
            loadImage(v.image).catch(() => null)
          )
        ]);

        if (cancelled) return;

        // 1. Outer Vinyl Toy Box Gradient Backdrop
        const outerGrad = ctx.createLinearGradient(0, 0, W, H);
        outerGrad.addColorStop(0, style.bgTop);
        outerGrad.addColorStop(1, style.bgBottom);
        ctx.fillStyle = outerGrad;
        ctx.fillRect(0, 0, W, H);

        // Subtle Pop-Art halftone dot pattern
        ctx.fillStyle = 'rgba(42, 27, 61, 0.055)';
        for (let x = 28; x < W; x += 34) {
          for (let y = 28; y < H; y += 34) {
            ctx.beginPath();
            ctx.arc(x, y, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // 2. Main Collectible Outer Card Frame
        ctx.save();
        ctx.fillStyle = '#FFFDF7';
        ctx.strokeStyle = '#2A1B3D';
        ctx.lineWidth = 10;
        drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 56);
        ctx.fill();
        ctx.stroke();

        // Top Hang-tab cutout (like real Pop Mart / blind-box toy packaging!)
        ctx.fillStyle = style.bgTop;
        drawRoundedRect(ctx, W / 2 - 78, 72, 156, 32, 16);
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.restore();

        // 3. Header Brand Bar
        ctx.fillStyle = '#2A1B3D';
        ctx.font = '900 50px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('TAMA-ECO', 88, 178);

        ctx.fillStyle = style.accent;
        ctx.font = '900 26px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillText('掌心生态盲盒手办 · COLLECTOR EDITION', 88, 218);

        // Rarity Foil Pill (top right)
        ctx.save();
        ctx.fillStyle = style.badge;
        ctx.strokeStyle = '#2A1B3D';
        ctx.lineWidth = 5;
        drawRoundedRect(ctx, W - 365, 134, 275, 58, 29);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = boxStyle === 'aurora' ? '#2A1B3D' : '#FFFFFF';
        ctx.font = '900 22px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(style.rarityLabel, W - 227, 171);
        ctx.restore();

        // 4. Acrylic Blister Display Window (Hero Toy Showcase)
        const winX = 84;
        const winY = 252;
        const winW = W - 168;
        const winH = 770;

        ctx.save();
        drawRoundedRect(ctx, winX, winY, winW, winH, 44);
        ctx.clip();

        // Draw illustrated meadow island inside blister window
        const bgScale = Math.max(winW / bgImg.width, winH / bgImg.height);
        const bw = bgImg.width * bgScale;
        const bh = bgImg.height * bgScale;
        ctx.drawImage(bgImg, winX + (winW - bw) / 2, winY + (winH - bh) / 2, bw, bh);

        // Soft glossy pedestal ellipse beneath figure
        ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
        ctx.beginPath();
        ctx.ellipse(W / 2, winY + winH - 108, 240, 48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(42, 27, 61, 0.25)';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Draw Mossy Figure + Equipped Accessories
        const figSize = 560;
        const figX = W / 2 - figSize / 2;
        const figY = winY + winH - figSize - 76;
        ctx.drawImage(mascotImg, figX, figY, figSize, figSize);
        drawCanvasAccessories(ctx, equipped, stage === 1 ? 2 : stage, figX, figY, figSize);

        // Diagonal Blister-Pack Acrylic Reflection Highlights!
        ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
        ctx.beginPath();
        ctx.moveTo(winX + 40, winY);
        ctx.lineTo(winX + 185, winY);
        ctx.lineTo(winX - 40, winY + 340);
        ctx.lineTo(winX - 185, winY + 340);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.beginPath();
        ctx.moveTo(winX + 235, winY);
        ctx.lineTo(winX + 285, winY);
        ctx.lineTo(winX + 60, winY + 340);
        ctx.lineTo(winX + 10, winY + 340);
        ctx.closePath();
        ctx.fill();

        // Floating "SERIES 01" Holographic Seal Sticker inside window
        ctx.save();
        ctx.translate(winX + winW - 118, winY + 112);
        ctx.rotate(0.14);
        ctx.fillStyle = '#FFE14D';
        ctx.strokeStyle = '#2A1B3D';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, 68, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2A1B3D';
        ctx.font = '900 22px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(stage === 3 ? '花环翼灵' : '元气芽团', 0, -4);
        ctx.font = '900 19px "PingFang SC", sans-serif';
        ctx.fillStyle = '#FF5C8A';
        ctx.fillText(`LV.${ecoLevel} MAX`, 0, 26);
        ctx.restore();

        ctx.restore();

        // Window thick ink outline
        ctx.strokeStyle = '#2A1B3D';
        ctx.lineWidth = 8;
        drawRoundedRect(ctx, winX, winY, winW, winH, 44);
        ctx.stroke();

        // 5. Lower Collector Specification Plate
        const plateY = 1054;
        ctx.fillStyle = '#2A1B3D';
        ctx.font = '900 44px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'left';
        const displayName = nickname.trim() || '森系主理人';
        ctx.fillText(`${displayName} 的专属芽团`, 88, plateY + 52);

        // Motto quote pill
        ctx.fillStyle = '#FFF5D6';
        ctx.strokeStyle = '#2A1B3D';
        ctx.lineWidth = 4;
        drawRoundedRect(ctx, 84, plateY + 78, W - 168, 78, 22);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#4A3666';
        ctx.font = '800 28px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`“ ${POSTER_MOTTOS[mottoIdx]} ”`, W / 2, plateY + 127);

        // Stats + Unlocked Rare Visitor Stamp Row
        const statsY = plateY + 186;
        // Left stat box: Carbon reduced
        ctx.fillStyle = '#E4FFF5';
        ctx.strokeStyle = '#2A1B3D';
        ctx.lineWidth = 4;
        drawRoundedRect(ctx, 84, statsY, 390, 126, 26);
        ctx.fill();
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#4E6B62';
        ctx.font = '800 22px "PingFang SC", sans-serif';
        ctx.fillText('累计为小岛吸收碳足迹', 114, statsY + 46);
        ctx.fillStyle = '#0FB981';
        ctx.font = '900 48px "PingFang SC", sans-serif';
        ctx.fillText(`${totalCarbonGrams} g CO₂`, 114, statsY + 104);

        // Right box: Rare Animal Friends Stamped
        ctx.fillStyle = '#FFF0F6';
        drawRoundedRect(ctx, 496, statsY, 500, 126, 26);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#9C3760';
        ctx.font = '800 22px "PingFang SC", sans-serif';
        ctx.fillText(`已点亮珍稀萌友 (${unlockedVisitors.length}/${RARE_VISITORS.length})`, 524, statsY + 40);

        visitorImgs.forEach((vImg, idx) => {
          if (!vImg) return;
          const cx = 562 + idx * 96;
          const cy = statsY + 86;
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, 32, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(vImg, cx - 32, cy - 32, 64, 64);
          ctx.restore();
          ctx.strokeStyle = '#2A1B3D';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(cx, cy, 32, 0, Math.PI * 2);
          ctx.stroke();
        });

        // 6. Bottom Serial Number & Designer Barcode Footer (100% blind-review safe)
        const footY = H - 122;
        ctx.fillStyle = '#2A1B3D';
        ctx.font = '900 24px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(serialNo, 88, footY + 16);
        ctx.fillStyle = '#7A6894';
        ctx.font = '700 20px "PingFang SC", sans-serif';
        ctx.fillText('ECO-FRIENDLY DIGITAL COLLECTIBLE · LOW CARBON GUARDIAN', 88, footY + 48);

        // Crisp decorative barcode on bottom right
        let bx = W - 266;
        const bars = [4, 2, 6, 2, 3, 5, 2, 4, 2, 6, 3, 2, 5, 2, 4, 3, 6, 2, 3, 4];
        ctx.fillStyle = '#2A1B3D';
        bars.forEach((bwBar, i) => {
          if (i % 2 === 0) {
            ctx.fillRect(bx, footY - 8, bwBar * 2.2, 54);
          }
          bx += bwBar * 2.2 + 3;
        });

        setPosterUrl(canvas.toDataURL('image/png'));
      } finally {
        if (!cancelled) setRendering(false);
      }
    };

    renderPoster();
    return () => {
      cancelled = true;
    };
  }, [stage, theme, equipped, nickname, boxStyle, mottoIdx, totalCarbonGrams, ecoLevel, unlockedVisitors, serialNo]);

  const handleDownload = () => {
    if (!posterUrl) return;
    soundEngine.playShutter();
    const link = document.createElement('a');
    link.download = `TAMA-ECO-盲盒手办卡-${serialNo}.png`;
    link.href = posterUrl;
    link.click();
  };

  return (
    <div
      className="scroll-clean"
      style={{
        width: '100%',
        height: '100%',
        background: 'linear-gradient(180deg, #FFF7E8 0%, #EEFDF8 100%)',
        padding: '12px 12px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10
      }}
    >
      {/* Top Badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 900, color: '#2A1B3D' }}>🎁 专属潮玩盲盒卡</div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#6B5A82' }}>
            实时合成高清手办海报 · 手机长按图片直接存图
          </div>
        </div>
        <button
          className="icon-candy-btn accent"
          title="换一句治愈签文"
          onClick={() => {
            soundEngine.playButtonClick();
            setMottoIdx((prev) => (prev + 1) % POSTER_MOTTOS.length);
          }}
        >
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Live High-Res Generated Blind Box Card Image */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 274,
          margin: '0 auto',
          borderRadius: 22,
          overflow: 'hidden',
          border: '3px solid #2A1B3D',
          boxShadow: '0 8px 20px rgba(42,27,61,0.16), 0 4px 0 #2A1B3D',
          background: '#FFF'
        }}
      >
        {posterUrl ? (
          <img
            src={posterUrl}
            alt="TAMA-ECO 潮玩盲盒手办收藏卡"
            style={{ width: '100%', display: 'block', opacity: rendering ? 0.65 : 1, transition: 'opacity 0.2s' }}
          />
        ) : (
          <div style={{ height: 380, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
            正在封装盲盒手办...
          </div>
        )}
      </div>

      {/* Quick Customization Panel */}
      <div
        style={{
          background: '#FFFFFF',
          border: '2.5px solid #2A1B3D',
          borderRadius: 20,
          padding: '10px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 9
        }}
      >
        {/* Box edition selector */}
        <div style={{ display: 'flex', gap: 6 }}>
          {(['mint', 'peach', 'aurora'] as BoxStyleId[]).map((id) => (
            <button
              key={id}
              onClick={() => {
                soundEngine.playButtonClick();
                setBoxStyle(id);
              }}
              style={{
                flex: 1,
                padding: '6px 4px',
                borderRadius: 12,
                border: '2px solid #2A1B3D',
                background: boxStyle === id ? BOX_STYLES[id].bgTop : '#F8F7FC',
                fontFamily: 'inherit',
                fontSize: 11.5,
                fontWeight: 900,
                color: '#2A1B3D',
                cursor: 'pointer'
              }}
            >
              {BOX_STYLES[id].name}
            </button>
          ))}
        </div>

        {/* Custom nickname input */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, fontWeight: 900, whiteSpace: 'nowrap' }}>主理人代号</span>
          <input
            type="text"
            maxLength={8}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="输入你的潮玩代号"
            style={{
              flex: 1,
              padding: '6px 10px',
              borderRadius: 12,
              border: '2px solid #2A1B3D',
              background: '#FFFDF7',
              fontFamily: 'inherit',
              fontSize: 12.5,
              fontWeight: 800,
              color: '#2A1B3D',
              outline: 'none'
            }}
          />
        </div>

        <button className="pop-btn pink sm" style={{ width: '100%' }} onClick={handleDownload}>
          <Download size={15} /> 一键保存高清盲盒海报 (PNG)
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            fontSize: 10.5,
            fontWeight: 700,
            color: '#6B5A82'
          }}
        >
          <Sparkles size={12} color="#FF6B35" /> 微信内浏览可直接长按上方盲盒卡片保存到相册
        </div>
      </div>
    </div>
  );
};
