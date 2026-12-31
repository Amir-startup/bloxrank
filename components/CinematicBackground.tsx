"use client";

import { useEffect, useRef } from "react";

interface CinematicBackgroundProps {
  searching?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  isViolet: boolean;
}

export function CinematicBackground({ searching = false }: CinematicBackgroundProps) {
  const layer1Ref = useRef<HTMLDivElement>(null);
  const layer2Ref = useRef<HTMLDivElement>(null);
  const layer3Ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      if (prefersReduced) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetX = nx;
      targetY = ny;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const particles: Particle[] = [];
    const particleCount = prefersReduced ? 0 : 28;

    const resizeCanvas = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });

    if (canvas && particleCount > 0) {
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.22,
          vy: -0.15 - Math.random() * 0.28,
          size: 1 + Math.random() * 1.8,
          alpha: 0.16 + Math.random() * 0.34,
          isViolet: Math.random() > 0.45,
        });
      }
    }

    const tick = () => {
      if (!document.hidden) {
        currentX += (targetX - currentX) * 0.06;
        currentY += (targetY - currentY) * 0.06;

        if (layer1Ref.current) {
          layer1Ref.current.style.transform = `translate3d(${(-currentX * 6).toFixed(2)}px, ${(-currentY * 5).toFixed(2)}px, 0) scale(1.03)`;
        }
        if (layer2Ref.current) {
          layer2Ref.current.style.transform = `translate3d(${(-currentX * 13).toFixed(2)}px, ${(-currentY * 10).toFixed(2)}px, 0) scale(1.04)`;
        }
        if (layer3Ref.current) {
          layer3Ref.current.style.transform = `translate3d(${(-currentX * 19).toFixed(2)}px, ${(-currentY * 14).toFixed(2)}px, 0)`;
        }

        if (canvas && ctx && particles.length > 0) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.y < -10) {
              p.y = canvas.height + 10;
              p.x = Math.random() * canvas.width;
            }
            if (p.x < -10) p.x = canvas.width + 10;
            if (p.x > canvas.width + 10) p.x = -10;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.isViolet
              ? `rgba(168, 85, 247, ${p.alpha})`
              : `rgba(244, 63, 94, ${p.alpha * 0.85})`;
            ctx.fill();
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#08060D]"
      aria-hidden="true"
    >
      {/* Base night sky gradient */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(ellipse 80% 55% at 50% 18%, #1C1130 0%, #0D0916 58%, #06040A 100%)",
        }}
      />

      {/* Layer 1: Distant Night City & Industrial Skyline */}
      <div ref={layer1Ref} className="absolute inset-[-24px] will-change-transform opacity-75">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <linearGradient id="skyline-fade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1A102D" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#08060D" stopOpacity="1" />
            </linearGradient>
            <radialGradient id="crimson-glow-1" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="violet-beacon" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#A855F7" stopOpacity="0.36" />
              <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g fill="url(#skyline-fade)">
            <rect x="40" y="250" width="90" height="400" />
            <rect x="145" y="190" width="110" height="460" />
            <rect x="280" y="290" width="80" height="360" />
            <rect x="390" y="210" width="140" height="440" />
            <rect x="570" y="270" width="95" height="380" />
            <rect x="940" y="240" width="115" height="410" />
            <rect x="1080" y="175" width="130" height="475" />
            <rect x="1240" y="265" width="95" height="385" />
            <rect x="1365" y="205" width="145" height="445" />
          </g>

          <g stroke="#22143A" strokeWidth="4" fill="none">
            <path d="M220 550V140L370 140M220 200L320 140" />
            <path d="M1190 550V125L1030 125M1190 190L1085 125" />
          </g>

          <circle cx="245" cy="145" r="75" fill="url(#crimson-glow-1)" />
          <circle cx="1185" cy="130" r="85" fill="url(#crimson-glow-1)" />
          <circle cx="245" cy="145" r="2.5" fill="#FB7185" />
          <circle cx="1185" cy="130" r="2.5" fill="#FB7185" />
          <circle cx="460" cy="216" r="2" fill="#F43F5E" />
          <circle cx="1430" cy="212" r="2" fill="#F43F5E" />

          <g fill="#A855F7" fillOpacity="0.2">
            <rect x="165" y="230" width="18" height="3" />
            <rect x="195" y="230" width="18" height="3" />
            <rect x="165" y="250" width="18" height="3" />
            <rect x="420" y="245" width="24" height="3" />
            <rect x="455" y="245" width="24" height="3" />
            <rect x="1105" y="210" width="22" height="3" />
            <rect x="1140" y="210" width="22" height="3" />
            <rect x="1395" y="240" width="28" height="3" />
          </g>

          <circle cx="800" cy="340" r="280" fill="url(#violet-beacon)" />
        </svg>
      </div>

      {/* Layer 2: Voxel Industrial Containers, Floodlights & Wet Asphalt */}
      <div ref={layer2Ref} className="absolute inset-[-32px] will-change-transform">
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <defs>
            <linearGradient id="wet-asphalt" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#100B1C" />
              <stop offset="45%" stopColor="#0C0815" />
              <stop offset="100%" stopColor="#050408" />
            </linearGradient>
            <linearGradient id="violet-beam-left" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A855F7" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="crimson-beam-right" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="reflection-violet" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A855F7" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="reflection-crimson" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#F43F5E" stopOpacity="0" />
            </linearGradient>
          </defs>

          <polygon points="0,565 1600,565 1600,900 0,900" fill="url(#wet-asphalt)" />
          <g stroke="#26183D" strokeWidth="1.2" opacity="0.55">
            <line x1="800" y1="565" x2="800" y2="900" />
            <line x1="650" y1="565" x2="260" y2="900" />
            <line x1="950" y1="565" x2="1340" y2="900" />
            <line x1="420" y1="565" x2="-120" y2="850" />
            <line x1="1180" y1="565" x2="1720" y2="850" />
            <line x1="0" y1="640" x2="1600" y2="640" />
            <line x1="0" y1="740" x2="1600" y2="740" />
          </g>

          <g>
            <rect x="35" y="425" width="230" height="145" fill="#140E22" stroke="#2D1F47" strokeWidth="1.5" />
            <path d="M55 440V555M80 440V555M105 440V555M130 440V555M155 440V555M180 440V555M205 440V555M230 440V555" stroke="#1E1433" strokeWidth="3" />
            <rect x="70" y="330" width="180" height="95" fill="#18102A" stroke="#362457" strokeWidth="1.5" />
            <rect x="70" y="330" width="180" height="3" fill="#A855F7" fillOpacity="0.5" />
            <polygon points="265,425 320,445 320,565 265,570" fill="#0E0918" stroke="#25183C" />
          </g>

          <g>
            <rect x="1325" y="410" width="245" height="160" fill="#140E22" stroke="#2D1F47" strokeWidth="1.5" />
            <path d="M1350 425V555M1375 425V555M1400 425V555M1425 425V555M1450 425V555M1475 425V555M1500 425V555M1525 425V555" stroke="#1E1433" strokeWidth="3" />
            <polygon points="1325,410 1270,435 1270,565 1325,570" fill="#0E0918" stroke="#25183C" />
            <rect x="1340" y="315" width="190" height="95" fill="#1A112C" stroke="#3E2556" strokeWidth="1.5" />
            <rect x="1340" y="315" width="190" height="3" fill="#F43F5E" fillOpacity="0.55" />
          </g>

          <g>
            <rect x="335" y="210" width="8" height="355" fill="#211636" />
            <rect x="325" y="205" width="28" height="10" rx="2" fill="#322052" />
            <circle cx="339" cy="212" r="4" fill="#A855F7" />
            <polygon points="339,214 680,580 180,580" fill="url(#violet-beam-left)" />

            <rect x="1255" y="205" width="8" height="360" fill="#211636" />
            <rect x="1245" y="200" width="28" height="10" rx="2" fill="#3D1B36" />
            <circle cx="1259" cy="207" r="4" fill="#F43F5E" />
            <polygon points="1259,209 1440,580 940,580" fill="url(#crimson-beam-right)" />
          </g>

          <ellipse cx="420" cy="690" rx="190" ry="26" fill="url(#reflection-violet)" />
          <ellipse cx="1160" cy="705" rx="210" ry="28" fill="url(#reflection-crimson)" />
          <ellipse cx="1390" cy="650" rx="110" ry="18" fill="url(#reflection-crimson)" />
          <ellipse cx="220" cy="660" rx="95" ry="15" fill="url(#reflection-violet)" />
        </svg>
      </div>

      {/* Layer 3: Drifting Volumetric Mist */}
      <div ref={layer3Ref} className="absolute inset-[-40px] will-change-transform">
        <div
          className="animate-fog-slow absolute inset-0 opacity-70"
          style={{
            background:
              "radial-gradient(ellipse 65% 32% at 28% 72%, rgba(168, 85, 247, 0.1), transparent 70%), radial-gradient(ellipse 55% 30% at 75% 68%, rgba(244, 63, 94, 0.1), transparent 70%)",
          }}
        />
      </div>

      {/* Layer 4: Floating Sparks / Dust Particles */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Search state intensification + vignette */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          background: searching
            ? "radial-gradient(circle at 50% 45%, rgba(168, 85, 247, 0.14) 0%, rgba(7, 4, 13, 0.84) 70%)"
            : "radial-gradient(circle at 50% 42%, rgba(8, 6, 13, 0.18) 0%, rgba(8, 6, 13, 0.74) 85%)",
        }}
      />

      {/* Film grain */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: "radial-gradient(#ffffff 0.7px, transparent 0.7px)",
          backgroundSize: "3px 3px",
        }}
      />
    </div>
  );
}
