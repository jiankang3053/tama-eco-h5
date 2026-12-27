import React, { useEffect, useState } from 'react';
import { Check, Lock, Sparkles, Star, Sun, Moon, X, Heart } from 'lucide-react';
import {
  ACCESSORIES,
  DECOR_ITEMS,
  RARE_VISITORS
} from '../data/gameData';
import type {
  AccessorySlot,
  EvolutionStage,
  IslandTheme,
  RareVisitor
} from '../data/gameData';
import { MascotDisplay } from './MascotDisplay';
import type { EquippedAccessories } from './MascotDisplay';
import { soundEngine } from '../audio/soundEngine';

interface StudioDrawerProps {
  stage: EvolutionStage;
  theme: IslandTheme;
  stars: number;
  equipped: EquippedAccessories;
  ownedItems: string[];
  activeDecors: string[];
  unlockedVisitors: string[];
  activeVisitorId: string | null;
  initialTab?: 'dress' | 'album';
  onEquipAccessory: (slot: AccessorySlot, itemId: string | null) => void;
  onBuyOrToggleDecor: (decorId: string) => void;
  onBuyAccessory: (itemId: string, slot: AccessorySlot, price: number) => void;
  onToggleTheme: (theme: IslandTheme) => void;
  onUnlockVisitor: (visitor: RareVisitor) => void;
  onInviteVisitor: (visitorId: string | null) => void;
}

export const StudioDrawer: React.FC<StudioDrawerProps> = ({
  stage,
  theme,
  stars,
  equipped,
  ownedItems,
  activeDecors,
  unlockedVisitors,
  activeVisitorId,
  initialTab = 'dress',
  onEquipAccessory,
  onBuyOrToggleDecor,
  onBuyAccessory,
  onToggleTheme,
  onUnlockVisitor,
  onInviteVisitor
}) => {
  const [mainTab, setMainTab] = useState<'dress' | 'album'>(initialTab);
  useEffect(() => {
    setMainTab(initialTab);
  }, [initialTab]);
  const [subTab, setSubTab] = useState<'head' | 'eyes' | 'neck' | 'decor'>('head');
  const [selectedVisitor, setSelectedVisitor] = useState<RareVisitor | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const flashToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 1600);
  };

  const handleAccessoryClick = (id: string, slot: AccessorySlot, price: number) => {
    const owned = ownedItems.includes(id);
    if (owned) {
      soundEngine.playButtonClick();
      onEquipAccessory(slot, equipped[slot] === id ? null : id);
      return;
    }
    if (stars < price) {
      soundEngine.playBonk();
      flashToast(`还差 ${price - stars} ★，去玩一局减碳街机就能拿满！`);
      return;
    }
    soundEngine.playSparkle();
    onBuyAccessory(id, slot, price);
    flashToast('解锁成功，已为芽团换上新潮装 ✨');
  };

  const handleDecorClick = (id: string, price: number) => {
    const owned = ownedItems.includes(id);
    if (!owned && stars < price) {
      soundEngine.playBonk();
      flashToast(`还需要 ${price - stars} ★ 才能解锁这件箱庭摆件哦！`);
      return;
    }
    soundEngine.playSparkle();
    onBuyOrToggleDecor(id);
  };

  const handleVisitorTap = (visitor: RareVisitor) => {
    const unlocked = unlockedVisitors.includes(visitor.id);
    if (unlocked) {
      soundEngine.playButtonClick();
      setSelectedVisitor(visitor);
      return;
    }
    if (stars < visitor.unlockCost) {
      soundEngine.playBonk();
      flashToast(`需要 ${visitor.unlockCost} ★ 召唤「${visitor.name}」来小岛做客！`);
      return;
    }
    soundEngine.playFanfare();
    onUnlockVisitor(visitor);
    setSelectedVisitor(visitor);
  };

  const filteredAccessories = ACCESSORIES.filter((item) => item.slot === subTab);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: '#FFFDF7',
        overflow: 'hidden'
      }}
    >
      {/* Top Switcher Bar */}
      <div
        style={{
          padding: '10px 12px 8px',
          display: 'flex',
          gap: 8,
          background: '#F4FDF9',
          borderBottom: '2.5px solid #2A1B3D',
          flexShrink: 0
        }}
      >
        <button
          onClick={() => {
            soundEngine.playButtonClick();
            setMainTab('dress');
          }}
          style={{
            flex: 1,
            padding: '8px 10px',
            borderRadius: 14,
            border: '2.5px solid #2A1B3D',
            background: mainTab === 'dress' ? '#FFE14D' : '#FFF',
            boxShadow: mainTab === 'dress' ? '0 3px 0 #2A1B3D' : 'none',
            fontFamily: 'inherit',
            fontWeight: 900,
            fontSize: 13,
            color: '#2A1B3D',
            cursor: 'pointer'
          }}
        >
          🎀 潮装 & 箱庭
        </button>
        <button
          onClick={() => {
            soundEngine.playButtonClick();
            setMainTab('album');
          }}
          style={{
            flex: 1,
            padding: '8px 10px',
            borderRadius: 14,
            border: '2.5px solid #2A1B3D',
            background: mainTab === 'album' ? '#FF85AC' : '#FFF',
            color: mainTab === 'album' ? '#FFF' : '#2A1B3D',
            boxShadow: mainTab === 'album' ? '0 3px 0 #2A1B3D' : 'none',
            fontFamily: 'inherit',
            fontWeight: 900,
            fontSize: 13,
            cursor: 'pointer'
          }}
        >
          🐾 萌友图鉴 ({unlockedVisitors.length}/{RARE_VISITORS.length})
        </button>
      </div>

      {/* Toast Banner */}
      {toast && (
        <div
          style={{
            position: 'absolute',
            top: 56,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 30,
            background: '#2A1B3D',
            color: '#FFF9EE',
            padding: '6px 14px',
            borderRadius: 999,
            fontSize: 11.5,
            fontWeight: 800,
            whiteSpace: 'nowrap',
            boxShadow: '0 6px 16px rgba(42,27,61,0.28)'
          }}
        >
          {toast}
        </div>
      )}

      {/* TAB 1: DRESS-UP & DIORAMA */}
      {mainTab === 'dress' && (
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          {/* Compact Live Preview Stage */}
          <div
            style={{
              position: 'relative',
              height: 162,
              flexShrink: 0,
              backgroundImage: `url(${theme === 'aurora' ? './assets/island-aurora.jpg' : './assets/island-day.jpg'})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center 68%',
              borderBottom: '2.5px solid #2A1B3D',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden'
            }}
          >
            <MascotDisplay stage={stage === 1 ? 2 : stage} equipped={equipped} size={146} interactive={false} />

            {/* Day / Aurora Weather Toggle Pill */}
            <div
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                display: 'flex',
                background: 'rgba(255,250,240,0.92)',
                border: '2px solid #2A1B3D',
                borderRadius: 999,
                padding: 2,
                gap: 2
              }}
            >
              <button
                onClick={() => {
                  soundEngine.playButtonClick();
                  onToggleTheme('day');
                }}
                style={{
                  border: 'none',
                  borderRadius: 999,
                  padding: '4px 8px',
                  background: theme === 'day' ? '#FFE14D' : 'transparent',
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                  color: '#2A1B3D'
                }}
              >
                <Sun size={12} /> 晴昼
              </button>
              <button
                onClick={() => {
                  soundEngine.playButtonClick();
                  onToggleTheme('aurora');
                }}
                style={{
                  border: 'none',
                  borderRadius: 999,
                  padding: '4px 8px',
                  background: theme === 'aurora' ? '#9B7BFF' : 'transparent',
                  color: theme === 'aurora' ? '#FFF' : '#2A1B3D',
                  fontSize: 11,
                  fontWeight: 800,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3
                }}
              >
                <Moon size={12} /> 极光
              </button>
            </div>

            <div
              style={{
                position: 'absolute',
                bottom: 8,
                left: 10,
                padding: '3px 9px',
                borderRadius: 999,
                background: 'rgba(255,250,240,0.92)',
                border: '2px solid #2A1B3D',
                fontSize: 10.5,
                fontWeight: 800
              }}
            >
              实时穿搭预览
            </div>
          </div>

          {/* Category Sub-Tabs */}
          <div style={{ display: 'flex', gap: 6, padding: '10px 12px 6px', flexShrink: 0 }}>
            {[
              { id: 'head', label: '头饰' },
              { id: 'eyes', label: '眼镜' },
              { id: 'neck', label: '配饰' },
              { id: 'decor', label: '小岛摆件' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => {
                  soundEngine.playButtonClick();
                  setSubTab(cat.id as 'head' | 'eyes' | 'neck' | 'decor');
                }}
                style={{
                  flex: 1,
                  padding: '6px 4px',
                  borderRadius: 999,
                  border: '2px solid #2A1B3D',
                  background: subTab === cat.id ? '#5BE8C1' : '#FFF',
                  fontFamily: 'inherit',
                  fontWeight: 800,
                  fontSize: 12,
                  color: '#2A1B3D',
                  cursor: 'pointer'
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Item Grid */}
          <div className="scroll-clean" style={{ flex: 1, padding: '6px 12px 14px' }}>
            {subTab !== 'decor' ? (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
                {filteredAccessories.map((item) => {
                  const owned = ownedItems.includes(item.id);
                  const active = equipped[item.slot] === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleAccessoryClick(item.id, item.slot, item.price)}
                      style={{
                        textAlign: 'left',
                        padding: '10px 10px',
                        borderRadius: 18,
                        border: '2.5px solid #2A1B3D',
                        background: active ? '#FFF5C0' : '#FFFFFF',
                        boxShadow: active ? '0 3px 0 #2A1B3D' : '0 2px 0 rgba(42,27,61,0.16)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 5,
                        fontFamily: 'inherit'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span
                          style={{
                            width: 12,
                            height: 12,
                            borderRadius: '50%',
                            background: item.color,
                            border: '2px solid #2A1B3D',
                            display: 'inline-block'
                          }}
                        />
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 900,
                            padding: '2px 7px',
                            borderRadius: 999,
                            background: active ? '#0FB981' : owned ? '#E8FAF4' : '#FFF0D6',
                            color: active ? '#FFF' : '#2A1B3D',
                            border: '1.5px solid #2A1B3D',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 2
                          }}
                        >
                          {active ? (
                            <>
                              <Check size={10} /> 已佩戴
                            </>
                          ) : owned ? (
                            '点击穿戴'
                          ) : (
                            <>
                              <Star size={10} fill="#FF9F1A" color="#FF9F1A" /> {item.price}
                            </>
                          )}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 900, color: '#2A1B3D' }}>{item.name}</div>
                      <div style={{ fontSize: 10.5, fontWeight: 600, color: '#6B5A82', lineHeight: 1.35 }}>
                        {item.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
                {DECOR_ITEMS.map((dec) => {
                  const owned = ownedItems.includes(dec.id);
                  const placed = activeDecors.includes(dec.id);
                  return (
                    <button
                      key={dec.id}
                      onClick={() => handleDecorClick(dec.id, dec.price)}
                      style={{
                        textAlign: 'left',
                        padding: '10px',
                        borderRadius: 18,
                        border: '2.5px solid #2A1B3D',
                        background: placed ? '#E4FFF5' : '#FFF',
                        boxShadow: placed ? '0 3px 0 #2A1B3D' : '0 2px 0 rgba(42,27,61,0.16)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 5,
                        fontFamily: 'inherit'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 16 }}>
                          {dec.icon === 'windmill'
                            ? '🎡'
                            : dec.icon === 'mushroom'
                              ? '🍄'
                              : dec.icon === 'clover'
                                ? '🍀'
                                : '🌈'}
                        </span>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 900,
                            padding: '2px 7px',
                            borderRadius: 999,
                            background: placed ? '#0FB981' : owned ? '#F3F0FF' : '#FFF0D6',
                            color: placed ? '#FFF' : '#2A1B3D',
                            border: '1.5px solid #2A1B3D'
                          }}
                        >
                          {placed ? '已摆放' : owned ? '点击摆放' : `★ ${dec.price}`}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 900, color: '#2A1B3D' }}>{dec.name}</div>
                      <div style={{ fontSize: 10.5, fontWeight: 600, color: '#6B5A82', lineHeight: 1.35 }}>
                        {dec.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div
              style={{
                marginTop: 12,
                padding: '10px 12px',
                borderRadius: 16,
                background: 'linear-gradient(135deg, #FFF6D6 0%, #E9FFF7 100%)',
                border: '2px dashed #2A1B3D',
                fontSize: 11.5,
                fontWeight: 800,
                color: '#46345E',
                lineHeight: 1.45,
                textAlign: 'center'
              }}
            >
              ✨ 小贴士：所有穿搭与极光天色都会实时同步到你的「盲盒手办海报」中！
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: RARE ANIMAL COLLECTOR ALBUM */}
      {mainTab === 'album' && (
        <div className="scroll-clean" style={{ flex: 1, padding: '10px 12px 16px' }}>
          <div
            style={{
              background: 'linear-gradient(135deg, #FFF4D6 0%, #E7FFF6 100%)',
              border: '2px solid #2A1B3D',
              borderRadius: 16,
              padding: '9px 12px',
              marginBottom: 10,
              fontSize: 11.5,
              fontWeight: 700,
              color: '#46345E',
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}
          >
            <Sparkles size={18} color="#FF6B35" style={{ flexShrink: 0 }} />
            <span>
              用低碳星星点亮 <b>4 位中国珍稀萌友全息图鉴</b>，还能邀请它们来你的箱庭小岛做客合拍！
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {RARE_VISITORS.map((visitor) => {
              const unlocked = unlockedVisitors.includes(visitor.id);
              const isVisiting = activeVisitorId === visitor.id;
              return (
                <div
                  key={visitor.id}
                  onClick={() => handleVisitorTap(visitor)}
                  className={unlocked ? 'holo-card' : ''}
                  style={{
                    borderRadius: 20,
                    border: '2.5px solid #2A1B3D',
                    background: '#FFF',
                    boxShadow: '0 4px 0 #2A1B3D',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'relative'
                  }}
                >
                  <div style={{ position: 'relative', aspectRatio: '1 / 1', overflow: 'hidden', background: '#F2EEF8' }}>
                    <img
                      src={visitor.image}
                      alt={visitor.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                        filter: unlocked ? 'none' : 'grayscale(0.75) brightness(0.72) blur(1px)'
                      }}
                    />
                    <span
                      style={{
                        position: 'absolute',
                        top: 7,
                        left: 7,
                        padding: '2px 7px',
                        borderRadius: 999,
                        background: visitor.rarity === 'SP' ? '#FF5C8A' : visitor.rarity === 'SSR' ? '#FFE14D' : '#5BE8C1',
                        color: visitor.rarity === 'SP' ? '#FFF' : '#2A1B3D',
                        border: '2px solid #2A1B3D',
                        fontSize: 10,
                        fontWeight: 900
                      }}
                    >
                      {visitor.rarity}
                    </span>

                    {isVisiting && (
                      <span
                        style={{
                          position: 'absolute',
                          top: 7,
                          right: 7,
                          padding: '2px 7px',
                          borderRadius: 999,
                          background: '#0FB981',
                          color: '#FFF',
                          border: '2px solid #2A1B3D',
                          fontSize: 9.5,
                          fontWeight: 900
                        }}
                      >
                        做客中
                      </span>
                    )}

                    {!unlocked && (
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'rgba(42, 27, 61, 0.35)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 4,
                          color: '#FFF'
                        }}
                      >
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: 999,
                            background: '#2A1B3D',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <Lock size={16} />
                        </div>
                        <span
                          style={{
                            padding: '2px 9px',
                            borderRadius: 999,
                            background: '#FFE14D',
                            color: '#2A1B3D',
                            border: '2px solid #2A1B3D',
                            fontSize: 11,
                            fontWeight: 900
                          }}
                        >
                          ★ {visitor.unlockCost} 召唤
                        </span>
                      </div>
                    )}
                  </div>

                  <div style={{ padding: '8px 9px 10px' }}>
                    <div style={{ fontSize: 13.5, fontWeight: 900, color: '#2A1B3D' }}>{visitor.name}</div>
                    <div style={{ fontSize: 10.5, fontWeight: 700, color: '#6B5A82', marginTop: 2 }}>
                      {visitor.statusTag}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Collector Card Spotlight Modal */}
      {selectedVisitor && (
        <div
          onClick={() => setSelectedVisitor(null)}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 50,
            background: 'rgba(42, 27, 61, 0.62)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              background: '#FFFDF7',
              border: '3px solid #2A1B3D',
              borderRadius: 24,
              boxShadow: '0 10px 0 #2A1B3D',
              overflow: 'hidden'
            }}
          >
            <div style={{ position: 'relative', height: 215 }} className="holo-card">
              <img
                src={selectedVisitor.image}
                alt={selectedVisitor.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
              <button
                onClick={() => setSelectedVisitor(null)}
                className="icon-candy-btn"
                style={{ position: 'absolute', top: 10, right: 10, width: 32, height: 32 }}
              >
                <X size={16} />
              </button>
              <span
                style={{
                  position: 'absolute',
                  bottom: 10,
                  left: 12,
                  padding: '4px 11px',
                  borderRadius: 999,
                  background: '#FFE14D',
                  border: '2px solid #2A1B3D',
                  fontSize: 11,
                  fontWeight: 900
                }}
              >
                {selectedVisitor.rarity} · {selectedVisitor.habitat}
              </span>
            </div>

            <div style={{ padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 19, fontWeight: 900 }}>{selectedVisitor.name}</div>
                <div style={{ fontSize: 11.5, fontWeight: 800, color: '#FF6B35' }}>{selectedVisitor.title}</div>
              </div>

              <div
                style={{
                  background: '#FFF5F8',
                  border: '2px dashed #FF85AC',
                  borderRadius: 12,
                  padding: '8px 10px',
                  fontSize: 12,
                  fontWeight: 800,
                  color: '#A12A56'
                }}
              >
                {selectedVisitor.quote}
              </div>

              <p style={{ margin: 0, fontSize: 12, lineHeight: 1.55, color: '#4B3A63', fontWeight: 600 }}>
                {selectedVisitor.ecoFact}
              </p>

              <button
                className={activeVisitorId === selectedVisitor.id ? 'pop-btn mint sm' : 'pop-btn primary sm'}
                style={{ width: '100%', marginTop: 4 }}
                onClick={() => {
                  soundEngine.playSparkle();
                  onInviteVisitor(activeVisitorId === selectedVisitor.id ? null : selectedVisitor.id);
                  setSelectedVisitor(null);
                }}
              >
                <Heart size={15} fill="currentColor" />
                {activeVisitorId === selectedVisitor.id ? '已在小岛做客（点击送回休息）' : '邀请它去箱庭小岛做客！'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
