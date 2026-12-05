import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

interface SplashScreenProps {
  visible: boolean;
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ visible, onFinish }) => {
  const [dimming, setDimming] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setDimming(false);
    const dimTimer = window.setTimeout(() => setDimming(true), 2400);
    const doneTimer = window.setTimeout(onFinish, 3000);
    return () => {
      window.clearTimeout(dimTimer);
      window.clearTimeout(doneTimer);
    };
  }, [visible, onFinish]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => {
            setDimming(true);
            window.setTimeout(onFinish, 120);
          }}
          role="dialog"
          aria-label="Habit Tracker Loading"
          className="fixed inset-0 z-[100] bg-black text-[#e5e5e0] flex items-center justify-center min-h-[100dvh] px-5 pt-6 pb-[calc(28px+env(safe-area-inset-bottom))] select-none cursor-pointer overflow-hidden"
        >
          {/* Ambient radial glow that softly dims out before exit */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.75 }}
            animate={
              dimming
                ? { opacity: 0, scale: 0.92 }
                : { opacity: [0, 0.32, 0.18], scale: [0.75, 1.08, 1.04] }
            }
            transition={{ duration: dimming ? 0.5 : 2.3, ease: 'easeOut' }}
            className="pointer-events-none absolute w-[460px] h-[460px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.14)_0%,transparent_70%)]"
          />

          {/* Shift upward on phones so bottom browser chrome never clips text */}
          <motion.div
            animate={
              dimming
                ? { opacity: 0, scale: 0.97, filter: 'blur(6px)' }
                : { opacity: 1, scale: 1, filter: 'blur(0px)' }
            }
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-2xl flex flex-col items-center text-center -translate-y-7 sm:translate-y-0"
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="mb-4"
            >
              <img
                src="./icon-192.png"
                alt=""
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border border-white/15 shadow-[0_0_30px_rgba(255,255,255,0.12)]"
              />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18, letterSpacing: '0.08em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.02em' }}
              transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="font-thoryxx text-[clamp(1.35rem,5.4vw,2.75rem)] leading-[1.15] text-white tracking-wide max-w-full"
            >
              Habit Tracker.
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 sm:mt-4 font-thoryxx text-[clamp(0.95rem,4.3vw,1.9rem)] leading-[1.2] text-[#e2e2dc] break-words max-w-full"
            >
              @TG: THORYXX
            </motion.div>

            <div className="mt-7 w-40 sm:w-52 h-[2px] rounded-full bg-white/15 overflow-hidden">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2.35, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'left' }}
                className="h-full w-full bg-white"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
