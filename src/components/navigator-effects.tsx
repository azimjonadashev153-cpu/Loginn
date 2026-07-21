"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Navigation2, WifiOff } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function AmbientBackground() {
  const stars = Array.from({ length: 28 }, (_, index) => ({
    left: `${(index * 37) % 101}%`,
    top: `${(index * 53) % 97}%`,
    delay: `${(index % 9) * 0.45}s`,
    size: `${index % 4 === 0 ? 3 : 2}px`,
  }));

  return (
    <div className="ambient-bg" aria-hidden="true">
      <div className="aurora aurora-one" />
      <div className="aurora aurora-two" />
      <div className="ambient-grid" />
      {stars.map((star, index) => (
        <i className="ambient-star" key={index} style={{ left: star.left, top: star.top, animationDelay: star.delay, width: star.size, height: star.size }} />
      ))}
    </div>
  );
}

export function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const timeout = window.setTimeout(() => setVisible(false), reduceMotion ? 150 : 1450);
    return () => window.clearTimeout(timeout);
  }, [reduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div className="splash" initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.45 }}>
          <motion.div className="splash-orbit" animate={reduceMotion ? undefined : { rotate: 360 }} transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}>
            <span />
          </motion.div>
          <motion.div initial={{ scale: 0.75, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 180, damping: 16 }} className="splash-mark">
            <Navigation2 size={30} fill="currentColor" />
          </motion.div>
          <div className="splash-name">NAVIGATOR <b>AI</b></div>
          <div className="splash-loader"><i /></div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

type Ripple = { id: number; x: number; y: number };

export function CustomCursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const target = useRef({ x: -100, y: -100 });
  const current = useRef({ x: -100, y: -100 });
  const [ripples, setRipples] = useState<Ripple[]>([]);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    const move = (event: MouseEvent) => {
      target.current = { x: event.clientX, y: event.clientY };
      document.documentElement.style.setProperty("--mouse-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--mouse-y", `${event.clientY}px`);
      dot.current?.style.setProperty("transform", `translate3d(${event.clientX}px, ${event.clientY}px, 0)`);
    };
    const animate = () => {
      current.current.x += (target.current.x - current.current.x) * 0.16;
      current.current.y += (target.current.y - current.current.y) * 0.16;
      ring.current?.style.setProperty("transform", `translate3d(${current.current.x}px, ${current.current.y}px, 0)`);
      frame = requestAnimationFrame(animate);
    };
    const hover = (event: Event) => {
      const interactive = (event.target as HTMLElement).closest("button, a, input, [data-cursor]");
      ring.current?.classList.toggle("cursor-hover", Boolean(interactive));
    };
    const click = (event: MouseEvent) => {
      const id = Date.now();
      setRipples((items) => [...items.slice(-3), { id, x: event.clientX, y: event.clientY }]);
      window.setTimeout(() => setRipples((items) => items.filter((item) => item.id !== id)), 700);
    };
    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mouseover", hover, { passive: true });
    window.addEventListener("click", click);
    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", hover);
      window.removeEventListener("click", click);
    };
  }, []);

  return (
    <div className="cursor-layer" aria-hidden="true">
      <div ref={ring} className="cursor-ring"><i /><i /><i /></div>
      <div ref={dot} className="cursor-dot" />
      {ripples.map((ripple) => <span key={ripple.id} className="cursor-ripple" style={{ left: ripple.x, top: ripple.y }} />)}
    </div>
  );
}

export function ConnectionNotice() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    setOnline(navigator.onLine);
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  return (
    <AnimatePresence>
      {!online && (
        <motion.div className="offline-notice" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }}>
          <WifiOff size={15} /> Offline mode · cached navigation remains available
        </motion.div>
      )}
    </AnimatePresence>
  );
}
