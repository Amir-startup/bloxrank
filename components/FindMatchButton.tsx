"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { CrosshairIcon } from "./Icons";

interface FindMatchButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

export function FindMatchButton({ label, onClick, disabled = false }: FindMatchButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  function handleMouseMove(e: React.MouseEvent<HTMLButtonElement>) {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    setOffset({ x: dx * 5, y: dy * 3.5 });
  }

  function handleMouseLeave() {
    setOffset({ x: 0, y: 0 });
  }

  return (
    <motion.button
      ref={btnRef}
      type="button"
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      whileHover={{ scale: 1.025 }}
      whileTap={{ scale: 0.975 }}
      transition={{ type: "spring", stiffness: 260, damping: 20, mass: 0.6 }}
      className="group relative inline-flex h-16 sm:h-[68px] w-full max-w-[380px] sm:w-[360px] items-center justify-center gap-3 overflow-hidden rounded-xl border border-[#F43F5E]/60 bg-gradient-to-r from-[#9333EA] via-[#C026D3] to-[#F43F5E] px-8 text-base font-black uppercase tracking-[0.14em] text-[#FFF1F2] shadow-[0_14px_40px_-8px_rgba(244,63,94,0.55)] focus:outline-none disabled:opacity-60"
    >
      <span className="pointer-events-none absolute inset-x-3 top-0.5 h-px bg-white/55" />
      <span className="animate-sheen pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-white/40 to-transparent" />

      <CrosshairIcon className="relative z-10 h-5 w-5 text-white transition-transform duration-200 group-hover:rotate-90" />
      <span className="relative z-10">{label}</span>
    </motion.button>
  );
}
