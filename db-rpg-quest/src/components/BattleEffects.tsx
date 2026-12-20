import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type BattleEffectType = 'none' | 'slash' | 'critical' | 'enemyHit';

interface BattleEffectsProps {
  effect: BattleEffectType;
  damageValue: number | null;
  isCritical: boolean;
}

export const BattleEffects: React.FC<BattleEffectsProps> = ({
  effect,
  damageValue,
  isCritical,
}) => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-20 flex items-center justify-center">
      {/* Screen Flash on Critical */}
      <AnimatePresence>
        {effect === 'critical' && (
          <motion.div
            key="crit-flash"
            initial={{ opacity: 0.9 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55 }}
            className="absolute inset-0 bg-amber-200/70 mix-blend-screen"
          />
        )}
      </AnimatePresence>

      {/* Red Vignette on Enemy Counterattack */}
      <AnimatePresence>
        {effect === 'enemyHit' && (
          <motion.div
            key="enemy-hit"
            initial={{ opacity: 0.75 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="absolute inset-0 bg-rose-600/45"
          />
        )}
      </AnimatePresence>

      {/* Slash / Critical Starburst SVG */}
      <AnimatePresence>
        {(effect === 'slash' || effect === 'critical') && (
          <motion.svg
            key={`slash-${effect}-${damageValue}`}
            viewBox="0 0 160 160"
            className="w-40 h-40 sm:w-48 sm:h-48 drop-shadow-[0_0_12px_rgba(255,255,255,0.95)]"
            initial={{ scale: 0.4, opacity: 0, rotate: -15 }}
            animate={{ scale: isCritical ? 1.25 : 1.0, opacity: [0, 1, 1, 0], rotate: 8 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.48 }}
          >
            {/* Main pixel-sharp diagonal slash */}
            <path
              d="M25 135 L78 68 L138 22 L95 85 L35 140 Z"
              fill={isCritical ? '#fde047' : '#e0f2fe'}
              stroke={isCritical ? '#f97316' : '#38bdf8'}
              strokeWidth="4"
            />
            {isCritical && (
              <>
                <path
                  d="M25 25 L84 72 L138 135 L72 86 Z"
                  fill="#ffffff"
                  stroke="#facc15"
                  strokeWidth="4"
                />
                {/* Pixel sparks */}
                <rect x="74" y="8" width="12" height="12" fill="#fde047" />
                <rect x="74" y="140" width="12" height="12" fill="#fde047" />
                <rect x="8" y="74" width="12" height="12" fill="#fde047" />
                <rect x="140" y="74" width="12" height="12" fill="#fde047" />
                <rect x="26" y="26" width="8" height="8" fill="#ffffff" />
                <rect x="126" y="126" width="8" height="8" fill="#ffffff" />
              </>
            )}
          </motion.svg>
        )}
      </AnimatePresence>

      {/* Floating Damage Popup */}
      <AnimatePresence>
        {damageValue !== null && (effect === 'slash' || effect === 'critical') && (
          <motion.div
            key={`dmg-${damageValue}-${effect}`}
            initial={{ y: 12, opacity: 0, scale: 0.7 }}
            animate={{ y: -38, opacity: [0, 1, 1, 0], scale: isCritical ? [0.9, 1.35, 1.15] : [0.8, 1.15, 1] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.95, ease: 'easeOut' }}
            className="absolute flex flex-col items-center"
          >
            {isCritical && (
              <span className="px-2.5 py-0.5 mb-1 text-xs sm:text-sm font-bold bg-amber-400 text-slate-950 border-2 border-white shadow-[0_0_16px_rgba(250,204,21,0.9)] tracking-wider">
                かいしんのいちげき!!
              </span>
            )}
            <span
              className={`font-pixel-num text-3xl sm:text-4xl font-bold drop-shadow-[0_4px_0_#000] ${
                isCritical ? 'text-amber-300' : 'text-white'
              }`}
            >
              -{damageValue}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Player Counterattack Damage Popup */}
      <AnimatePresence>
        {damageValue !== null && effect === 'enemyHit' && (
          <motion.div
            key={`hero-dmg-${damageValue}`}
            initial={{ y: 0, opacity: 0, scale: 0.75 }}
            animate={{ y: -28, opacity: [0, 1, 1, 0], scale: 1.1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85 }}
            className="absolute flex flex-col items-center"
          >
            <span className="px-2 py-0.5 mb-1 text-xs font-bold bg-rose-600 text-white border-2 border-white">
              はんげき！
            </span>
            <span className="font-pixel-num text-2xl sm:text-3xl text-rose-300 drop-shadow-[0_4px_0_#000]">
              -{damageValue} HP
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
