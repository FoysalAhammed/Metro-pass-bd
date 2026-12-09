import React from 'react';
import { motion } from 'framer-motion';

const FRONT_SKYLINE = [18, 28, 14, 34, 22, 40, 16, 26, 32, 20, 30, 24, 36, 18, 26, 22, 30];
const BACK_SKYLINE = [10, 16, 9, 20, 13, 24, 11, 17, 21, 14, 19, 16, 22, 12, 17, 15, 20];

const windowTexture =
  'repeating-linear-gradient(to right, rgba(255,255,255,0.10) 0px, rgba(255,255,255,0.10) 2px, transparent 2px, transparent 7px), repeating-linear-gradient(to bottom, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 8px)';

const STARS = [
  { x: 6, y: 18, s: 1.4, d: 0.4 },
  { x: 14, y: 34, s: 1, d: 1.1 },
  { x: 22, y: 12, s: 1.2, d: 0.8 },
  { x: 31, y: 26, s: 1, d: 1.6 },
  { x: 39, y: 9, s: 1.5, d: 0.3 },
  { x: 47, y: 22, s: 1, d: 1.3 },
  { x: 56, y: 14, s: 1.2, d: 0.6 },
  { x: 64, y: 30, s: 1, d: 1.5 },
  { x: 72, y: 11, s: 1.4, d: 0.5 },
  { x: 80, y: 24, s: 1, d: 1.2 },
  { x: 88, y: 8, s: 1.2, d: 0.9 },
  { x: 94, y: 20, s: 1, d: 0.2 },
];

export default function MetroScene({
  variant = 'card',
  className = '',
  stations = ['Uttara', 'Mirpur', 'Motijheel'],
  duration = 18,
}) {
  const banner = variant === 'banner';

  const height = banner ? 'h-44 sm:h-56 lg:h-64' : 'h-24 sm:h-28';
  const trainHeight = banner ? 'h-9 sm:h-11 lg:h-12' : 'h-9 sm:h-12';
  const trainBottom = banner ? 'bottom-8 sm:bottom-9' : 'bottom-6';
  const viaductBottom = banner ? 'bottom-6 sm:bottom-7' : 'bottom-4';
  const stationBottom = banner ? 'bottom-2 sm:bottom-3' : 'bottom-1';
  const skylineBottom = banner ? 'bottom-9 sm:bottom-10' : 'bottom-7';

  return (
    <div className={`relative overflow-hidden ${height} ${className}`}>
      
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#06240E_0%,#0F3D1B_52%,#14521F_100%)]" />
      <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-[#7BD389]/20 blur-3xl" />
      <div className="absolute -left-24 -top-10 h-56 w-56 rounded-full bg-[#2E7D32]/25 blur-3xl" />

      
      {banner && (
        <>
          <div className="absolute right-10 top-6 h-9 w-9 rounded-full bg-[#EAF6DC]/25 blur-[0.5px] ring-1 ring-[#EAF6DC]/20" />
          <div className="absolute inset-x-0 bottom-16 h-24 bg-gradient-to-t from-[#7BD389]/12 to-transparent" />
        </>
      )}

      
      {banner &&
        STARS.map((star, index) => (
          <motion.span
            key={index}
            className="absolute rounded-full bg-white"
            style={{ left: `${star.x}%`, top: `${star.y}%`, width: star.s * 2, height: star.s * 2 }}
            animate={{ opacity: [0.15, 0.8, 0.15] }}
            transition={{ duration: 3 + star.d * 2, repeat: Infinity, ease: 'easeInOut', delay: star.d }}
          />
        ))}

      
      <div
        className={`absolute ${skylineBottom} left-0 right-0 flex items-end gap-1 px-2 opacity-45 ${banner ? 'blur-[1px]' : ''}`}
      >
        {BACK_SKYLINE.map((h, index) => (
          <div
            key={index}
            className="flex-1 rounded-t-sm bg-[#0A3413]"
            style={{ height: `${banner ? h * 1.5 : h * 0.7}px` }}
          />
        ))}
      </div>

      <div className={`absolute ${skylineBottom} left-0 right-0 flex items-end gap-1 px-3 opacity-85`}>
        {FRONT_SKYLINE.map((h, index) => (
          <div
            key={index}
            className="flex-1 rounded-t-sm bg-[#083A12]"
            style={{
              height: `${banner ? h * 1.55 : h}px`,
              backgroundImage: windowTexture,
            }}
          />
        ))}
      </div>

      
      <div className={`absolute ${trainBottom} left-0 right-0`}>
        <motion.div
          className="flex items-center"
          initial={{ x: '-18%' }}
          animate={{ x: ['-18%', '105%'] }}
          transition={{ duration, repeat: Infinity, ease: 'linear' }}
        >
          <motion.div
            className="relative"
            animate={{ y: [0, -1.5, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            
            <div className="absolute right-0 top-1/2 h-6 w-24 -translate-y-1/2 translate-x-3 rounded-full bg-[#CFF7D8]/35 blur-xl" />
            <img
              src="/assets/metro-train.png"
              alt="Dhaka MRT train"
              className={`${trainHeight} w-auto max-w-none drop-shadow-[0_10px_14px_rgba(0,0,0,0.55)]`}
              draggable="false"
            />
          </motion.div>
        </motion.div>
      </div>

      
      <div
        className={`absolute ${viaductBottom} left-0 right-0 h-2 rounded-full bg-gradient-to-r from-[#082E12] via-[#2A5E32] to-[#082E12] shadow-[0_1px_0_rgba(123,211,137,0.35)]`}
      />
      <div className={`absolute ${viaductBottom} left-0 right-0 flex justify-between px-2`}>
        {Array.from({ length: banner ? 34 : 22 }).map((_, index) => (
          <span key={index} className="h-1 w-1 rounded-full bg-white/25" />
        ))}
      </div>

      
      {banner && (
        <div className={`absolute ${viaductBottom} left-0 right-0 flex justify-between px-10`}>
          {Array.from({ length: 7 }).map((_, index) => (
            <span key={index} className="h-8 w-1.5 rounded-b-sm bg-[#0B3316]/90" />
          ))}
        </div>
      )}

      
      <div className={`absolute ${stationBottom} left-0 right-0 flex items-center justify-between px-6 sm:px-10`}>
        {stations.map((station) => (
          <div key={station} className="flex flex-col items-center gap-0.5">
            <span className="relative flex h-2.5 w-2.5 items-center justify-center">
              <motion.span
                className="absolute inline-flex h-full w-full rounded-full bg-[#7BD389]/60"
                animate={{ scale: [1, 2.1], opacity: [0.6, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
              />
              <span className="relative h-2.5 w-2.5 rounded-full border border-white bg-[#7BD389] shadow-[0_0_8px_rgba(123,211,137,0.9)]" />
            </span>
            <span
              className={`font-bold uppercase tracking-wider text-white/80 ${
                banner ? 'text-[10px] sm:text-xs' : 'text-[8px]'
              }`}
            >
              {station}
            </span>
          </div>
        ))}
      </div>

      
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />
    </div>
  );
}
