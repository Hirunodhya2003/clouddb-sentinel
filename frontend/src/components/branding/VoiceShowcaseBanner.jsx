// Owner: Member 10 — Interactive Animated Motion Showcase with AI Voice Briefing (Web Speech API)
import React, { useEffect, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

const SLIDES = [
  {
    title: "Over Three Decades of Apparel Excellence",
    caption:
      "Welcome to S.P. Apparels Limited CloudDB Sentinel. Dressing the future with real-time fabric and accessories inventory intelligence.",
    badge: "S.P. APPARELS LTD.",
  },
  {
    title: "End-to-End Fabric & Trim Traceability",
    caption:
      "Track organic cotton knit rolls, GSM variants, YKK fasteners, global suppliers, and export buyers with ACID-compliant database precision.",
    badge: "FABRIC & ACCESSORIES",
  },
  {
    title: "Immutable Auditing & Zero-Downtime DR",
    caption:
      "Every stock movement and configuration change is protected by MySQL audit triggers, SHA-256 verified backups, and automated recovery drills.",
    badge: "ENTERPRISE ADBMS",
  },
];

export default function VoiceShowcaseBanner({ compact = false }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function speakSlide(idx) {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || muted) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(SLIDES[idx].caption);
    utterance.rate = 0.98;
    utterance.pitch = 1.0;
    utterance.onend = () => {
      setPlaying(false);
    };
    window.speechSynthesis.speak(utterance);
  }

  function toggleVoiceBriefing() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (playing) {
      window.speechSynthesis.cancel();
      setPlaying(false);
    } else {
      setPlaying(true);
      speakSlide(slideIdx);
    }
  }

  const current = SLIDES[slideIdx];

  return (
    <div className={`sp-voice-showcase ${compact ? "compact" : ""}`}>
      <div className="sp-voice-wave-bg" aria-hidden="true" />
      <div className="sp-voice-content">
        <span className="sp-voice-pill">{current.badge}</span>
        <h3>{current.title}</h3>
        <p>{current.caption}</p>

        <div className="sp-voice-controls">
          <button type="button" className="sp-voice-btn" onClick={toggleVoiceBriefing}>
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? "Pause Voice Tour" : "Play Voice Tour"}
          </button>

          <button
            type="button"
            className="sp-voice-icon-btn"
            onClick={() => {
              if (!muted && typeof window !== "undefined" && "speechSynthesis" in window) {
                window.speechSynthesis.cancel();
                setPlaying(false);
              }
              setMuted((m) => !m);
            }}
            aria-label={muted ? "Unmute voice tour" : "Mute voice tour"}
          >
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>

          <div className="sp-voice-dots" role="tablist" aria-label="Showcase slides">
            {SLIDES.map((s, i) => (
              <button
                key={s.title}
                type="button"
                className={i === slideIdx ? "active" : ""}
                onClick={() => {
                  setSlideIdx(i);
                  if (playing) speakSlide(i);
                }}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
