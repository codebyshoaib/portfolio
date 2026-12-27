"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { crashState, formatMb } from "./crash-model";

const LOG_TEXT = `console.log(record) audio:base64,${"T2dnUwACAAAAAAAAAADqnjMlAAAAAOyyzPIBHgF2b3JiaXMAAAAAAUSs".repeat(26)}`;
const GROW_MS = 1100;

export function CrashDemo() {
  const reduced = useReducedMotion();
  const [size, setSize] = useState(55);
  const [clamped, setClamped] = useState(false);
  const frame = useRef(0);
  const { wanted, used, dead, fill, message } = crashState(size, clamped);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const sendBig = () => {
    cancelAnimationFrame(frame.current);
    if (reduced) {
      setSize(100);
      return;
    }
    const start = performance.now();
    const step = (now: number) => {
      const done = Math.min(1, Math.max(0, (now - start) / GROW_MS));
      setSize(done * 100);
      if (done < 1) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  return (
    <div className="stage crash-demo">
      <div className={dead ? "phone is-dead" : "phone"} aria-hidden="true">
        <div className="phone-screen">
          <div className="phone-bar">Lessons</div>
          <div className="phone-row" />
          <div className="phone-row" />
          <div className="phone-row" />
          <div className="phone-row" />
          <div className="phone-row" />
          <div
            className="phone-flood"
            style={{ "--fill": `${fill}%` } as CSSProperties}
          >
            {LOG_TEXT}
          </div>
          <div className="phone-limit">
            <span>Memory limit, 192 MB</span>
          </div>
          <div className="phone-dead">
            <b>The app died</b>
            Out of memory
          </div>
        </div>
      </div>

      <div className="crash-controls">
        <p className="demo-label">Memory this log message takes</p>
        {/* The status line below says this in words, without a reading per frame. */}
        <p className="crash-reading" aria-hidden="true">
          {formatMb(used)}
        </p>
        <label className="demo-label" htmlFor="crash-size">
          Make the message bigger
        </label>
        <input
          type="range"
          id="crash-size"
          min="0"
          max="100"
          step="1"
          value={Math.round(size)}
          aria-valuetext={`${formatMb(wanted)} message`}
          onChange={(e) => {
            cancelAnimationFrame(frame.current);
            setSize(Number(e.target.value));
          }}
        />
        <label className="switch">
          <input
            type="checkbox"
            role="switch"
            checked={clamped}
            aria-checked={clamped}
            onChange={(e) => setClamped(e.target.checked)}
          />
          My fix: cut every message to 8 KB
        </label>
        <button type="button" className="btn" onClick={sendBig}>
          Send the 266 MB message
        </button>
        <output className="crash-status">{message}</output>
      </div>
    </div>
  );
}
