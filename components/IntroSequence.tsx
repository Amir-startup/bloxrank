"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export function IntroSequence() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const key = "bloxrank_intro_seen_v2";
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");

    const showTimer = setTimeout(() => setVisible(true), 0);
    const hideTimer = setTimeout(() => setVisible(false), 1150);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          className="pointer-events-none fixed inset-0 z-[70] flex items-center justify-center bg-[#08060D]/92"
        >
          <div className="flex flex-col items-center gap-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, filter: "blur(6px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-20 w-20"
            >
              <svg viewBox="0 0 36 36" fill="none" className="h-full w-full">
                <defs>
                  <linearGradient id="intro-grad" x1="4" y1="2" x2="32" y2="35" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#A855F7" />
                    <stop offset="100%" stopColor="#F43F5E" />
                  </linearGradient>
                </defs>
                <path
                  d="M18 2L32 9V21C32 28.18 26.05 33.42 18 35C9.95 33.42 4 28.18 4 21V9L18 2Z"
                  fill="#110D1B"
                />
                <motion.path
                  d="M18 2L32 9V21C32 28.18 26.05 33.42 18 35C9.95 33.42 4 28.18 4 21V9L18 2Z"
                  stroke="url(#intro-grad)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.5 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                />
                <path
                  d="M14 14H19.5C21.16 14 22.5 15.12 22.5 16.5C22.5 17.46 21.86 18.29 20.92 18.7C22.06 19.07 22.85 20.02 22.85 21.15C22.85 22.72 21.42 24 19.65 24H14V14ZM16.4 17.85H18.9C19.65 17.85 20.15 17.42 20.15 16.82C20.15 16.22 19.65 15.8 18.9 15.8H16.4V17.85ZM16.4 22.15H19.2C20.02 22.15 20.55 21.68 20.55 20.98C20.55 20.28 20.02 19.8 19.2 19.8H16.4V22.15Z"
                  fill="#F5F3FF"
                />
              </svg>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="text-lg font-black tracking-[0.26em] text-[#F5F3FF]"
            >
              BLOX<span className="bg-gradient-to-r from-[#C084FC] to-[#F43F5E] bg-clip-text text-transparent">RANK</span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
