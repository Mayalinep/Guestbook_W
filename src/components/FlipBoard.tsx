"use client";

import { useEffect, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789É&-.:/ ";

const ROWS = [
  { text: "DESTINATION :", header: true },
  { text: "\u2708  MARIAGE", header: false },
  { text: "   SALOMÉ-ARLETTY & EDOUARD", header: false },
  { text: "   15 MAI 2026", header: false },
];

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
        <FlipChar key={i} target={char} delay={rowDelay + i * 40} />
      ))}
    </div>
  );
}

export default function FlipBoard() {
  return (
    <div className="bg-board-bg rounded-xl px-6 py-5 shadow-2xl border border-board-border">
      {ROWS.map((row, i) => (
        <div
          key={i}
          className={`font-mono text-white ${
            row.header
              ? "text-xs text-board-dim mb-3 tracking-widest"
              : "text-base tracking-wide leading-8 sm:text-lg"
          }`}
        >
          <FlipRow text={row.text} rowDelay={row.header ? 300 : 800 + i * 500} />
        </div>
      ))}
    </div>
  );
}
