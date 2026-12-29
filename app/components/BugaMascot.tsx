"use client";

import { useEffect, useState } from "react";

export type BugaState = "idle" | "thinking" | "sending" | "celebrate";

interface BugaMascotProps {
  state?: BugaState;
  src?: string;
  size?: number;
  className?: string;
}

const GREETINGS = [
  "Сайн уу! Юугаар туслах вэ? 🦌",
  "SISPro эсвэл хүргэлт шалгах уу?",
  "Зураг явуулаад асууж болно шүү!",
  "Ажлын амжилт хүсье! ✨",
];

export default function BugaMascot({
  state = "idle",
  src = "/buga.png",
  size = 56,
  className = "",
}: BugaMascotProps) {
  const [clicked, setClicked] = useState(false);
  const [bubble, setBubble] = useState<string | null>(null);
  const [isNight, setIsNight] = useState(false);

  // Ажлын бус цаг (21:00–09:00) шалгах
  useEffect(() => {
    const checkHour = () => {
      const hour = new Date().getHours();
      setIsNight(hour >= 21 || hour < 9);
    };
    checkHour();
    const timer = setInterval(checkHour, 60_000);
    return () => clearInterval(timer);
  }, []);

  const handleClick = () => {
    setClicked(true);
    const randomMsg = GREETINGS[Math.floor(Math.random() * GREETINGS.length)];
    setBubble(randomMsg);

    setTimeout(() => setClicked(false), 650);
    setTimeout(() => setBubble(null), 2800);
  };

  // Ямар animation ажиллахыг сонгох
  let animClass = "animate-buga-float";
  if (clicked) animClass = "animate-buga-jump";
  else if (state === "celebrate") animClass = "animate-buga-celebrate";
  else if (state === "sending") animClass = "animate-buga-nod";
  else if (state === "thinking") animClass = "animate-buga-think";

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none animate-buga-enter ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Speech Bubble (Дарсан эсвэл баярласан үед) */}
      {(bubble || state === "celebrate") && (
        <div className="animate-buga-bubble pointer-events-none absolute -top-11 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-xl border border-white/15 bg-slate-900/95 px-3 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur">
          {state === "celebrate" ? "Бэлэн боллоо! 🎉" : bubble}
          <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-white/15 bg-slate-900/95" />
        </div>
      )}

      {/* Арын гэрэл (Glow pulse) */}
      <div
        className={`pointer-events-none absolute inset-0 rounded-full blur-md animate-buga-glow ${
          state === "celebrate"
            ? "bg-emerald-400/60"
            : state === "thinking"
            ? "bg-amber-400/60"
            : "bg-sky-400/50"
        }`}
      />

      {/* Бодож байх үеийн оч (Sparkles) */}
      {state === "thinking" && (
        <>
          <span className="pointer-events-none absolute -right-1 -top-1 text-xs animate-buga-sparkle">
            ✨
          </span>
          <span
            className="pointer-events-none absolute -left-1 bottom-1 text-[10px] animate-buga-sparkle"
            style={{ animationDelay: "0.4s" }}
          >
            ✦
          </span>
        </>
      )}

      {/* Баярлах үеийн эффект (Celebrate) */}
      {state === "celebrate" && (
        <>
          <span className="pointer-events-none absolute -left-2 -top-2 text-xs animate-buga-sparkle">
            🎉
          </span>
          <span
            className="pointer-events-none absolute -right-2 -top-1 text-xs animate-buga-sparkle"
            style={{ animationDelay: "0.2s" }}
          >
            ✨
          </span>
        </>
      )}

      {/* Шөнийн горимын Zzz (21:00–09:00) */}
      {isNight && state === "idle" && !clicked && (
        <span className="pointer-events-none absolute -right-2 -top-2 text-[10px] font-bold text-sky-300/90 animate-buga-zzz">
          Zzz
        </span>
      )}

      {/* Үндсэн буга зураг */}
      <button
        type="button"
        onClick={handleClick}
        title="Над дээр дараарай!"
        className={`relative z-10 h-full w-full cursor-pointer transition-transform duration-200 hover:scale-110 active:scale-95 focus:outline-none ${animClass}`}
      >
        <img
          src={src}
          alt="SISPro Буга"
          className="h-full w-full rounded-full object-contain drop-shadow-md"
          draggable={false}
        />
      </button>
    </div>
  );
}