"use client";

import { useEffect, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&.:/ ";

interface FlipCharProps {
  target: string;
  delay: number;
}

function FlipChar({ target, delay }: FlipCharProps) {
  const [display, setDisplay] = useState(" ");
  const [flipping, setFlipping] = useState(false);

  useEffect(() => {
    if (target === " ") return;

    const timeout = setTimeout(() => {
      let step = 0;
      const targetIndex = CHARS.indexOf(target.toUpperCase());
      const steps = targetIndex === -1 ? 4 : Math.max(4, targetIndex);

      const interval = setInterval(() => {
        setFlipping(true);
        if (step >= steps) {
          setDisplay(target.toUpperCase());
          setFlipping(false);
          clearInterval(interval);
        } else {
          setDisplay(CHARS[Math.floor(Math.random() * CHARS.length)]);
          step++;
        }
      }, 60);

      return () => clearInterval(interval);
    }, delay);

    return () => clearTimeout(timeout);
  }, [target, delay]);

  return (
    <span
      className={`inline-block transition-all duration-75 ${
        flipping ? "opacity-60 scale-y-95" : "opacity-100 scale-y-100"
      }`}
      style={{ minWidth: target === " " ? "0.5ch" : "1ch" }}
    >
      {display}
    </span>
  );
}

interface FlipRowProps {
  text: string;
  rowDelay: number;
}

function FlipRow({ text, rowDelay }: FlipRowProps) {
  return (
    <div className="flex items-center gap-0">
      {text.split("").map((char, i) => (
        <FlipChar
          key={i}
          target={char}
          delay={rowDelay + i * 40}
        />
      ))}
    </div>
  );
}

const ROWS = [
  { text: "DESTINATION :", indent: false },
  { text: "\u2708  MARIAGE", indent: false },
  { text: "   SALOME & EDOUARD", indent: false },
  { text: "   15 MAI 2026", indent: false },
];

export default function FlipBoard() {
  return (
    <div className="bg-[#1a1a1a] rounded-xl px-6 py-5 shadow-2xl border border-[#333]">
      {ROWS.map((row, i) => (
        <div
          key={i}
          className={`font-mono text-white ${
            i === 0
              ? "text-xs text-[#aaa] mb-3 tracking-widest"
              : "text-lg tracking-wider leading-8"
          }`}
        >
          <FlipRow text={row.text} rowDelay={i === 0 ? 300 : 800 + i * 500} />
        </div>
      ))}
    </div>
  );
}
