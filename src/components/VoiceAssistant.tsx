"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Volume2, VolumeX, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/contexts/ToastContext";

interface Props {
  isOpen:   boolean;
  onClose:  () => void;
  onResult: (text: string) => void;
}

export function VoiceAssistant({ isOpen, onClose, onResult }: Props) {
  const [listening,    setListening]    = useState(false);
  const [transcript,   setTranscript]   = useState("");
  const [speaking,     setSpeaking]     = useState(false);
  const [amplitudes,   setAmplitudes]   = useState<number[]>(Array(20).fill(4));
  const recRef     = useRef<any>(null);
  const animRef    = useRef<number>(0);
  const analyserRef= useRef<AnalyserNode | null>(null);
  const { error: showError } = useToast();

  // ── Noise visualizer ───────────────────────────────────────
  const startVisualizer = useCallback(async () => {
    try {
      const stream   = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx      = new AudioContext();
      const source   = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      analyserRef.current = analyser;

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        const bars = Array.from(data.slice(0, 20)).map(v => Math.max(4, (v / 255) * 40));
        setAmplitudes(bars);
        animRef.current = requestAnimationFrame(tick);
      };
      animRef.current = requestAnimationFrame(tick);
    } catch { /* mic permission denied */ }
  }, []);

  const stopVisualizer = useCallback(() => {
    cancelAnimationFrame(animRef.current);
    setAmplitudes(Array(20).fill(4));
  }, []);

  // ── Speech recognition ────────────────────────────────────
  const startListening = useCallback(() => {
    const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
    if (!SR) { showError("Not supported", "Speech Recognition requires Chrome or Edge."); return; }

    const rec = new SR();
    rec.lang            = "en-US";
    rec.interimResults  = true;
    rec.maxAlternatives = 1;
    rec.continuous      = false;

    rec.onstart  = () => { setListening(true); startVisualizer(); };
    rec.onresult = (e: any) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) { setTranscript(t); onResult(t); }
        else interim += t;
      }
      if (interim) setTranscript(interim);
    };
    rec.onerror  = () => { setListening(false); stopVisualizer(); };
    rec.onend    = () => { setListening(false); stopVisualizer(); };

    rec.start();
    recRef.current = rec;
  }, [startVisualizer, stopVisualizer, showError, onResult]);

  const stopListening = useCallback(() => {
    recRef.current?.stop();
    recRef.current = null;
    setListening(false);
    stopVisualizer();
  }, [stopVisualizer]);

  // ── Speech synthesis ──────────────────────────────────────
  const speak = useCallback((text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate   = 1.1;
    utt.pitch  = 1;
    utt.onstart = () => setSpeaking(true);
    utt.onend   = () => setSpeaking(false);
    window.speechSynthesis.speak(utt);
  }, []);

  const stopSpeaking = useCallback(() => {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }, []);

  useEffect(() => {
    if (!isOpen) { stopListening(); stopSpeaking(); setTranscript(""); }
  }, [isOpen, stopListening, stopSpeaking]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[160] bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1,   y: 0  }}
            exit={{    opacity: 0, scale: 0.9, y: 30  }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="fixed bottom-24 right-6 z-[161] w-72 rounded-2xl border border-white/[0.12] bg-[#08091d]/95 p-5 shadow-2xl backdrop-blur-2xl"
          >
            {/* Close */}
            <button onClick={onClose} className="absolute right-3 top-3 text-slate-600 hover:text-white transition-colors">
              <X className="h-4 w-4" />
            </button>

            {/* Title */}
            <p className="mb-4 text-xs font-black uppercase tracking-widest text-slate-500">Voice Assistant</p>

            {/* Noise visualizer bars */}
            <div className="flex h-12 items-end justify-center gap-0.5 mb-4">
              {amplitudes.map((h, i) => (
                <motion.div
                  key={i}
                  animate={{ height: h }}
                  transition={{ duration: 0.06 }}
                  className={cn(
                    "w-1.5 rounded-full",
                    listening ? "bg-gradient-to-t from-blue-500 to-cyan-400" : "bg-white/10"
                  )}
                  style={{ minHeight: 4 }}
                />
              ))}
            </div>

            {/* Transcript */}
            <div className="mb-4 min-h-[40px] rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-sm text-white">
              {transcript || <span className="text-slate-600 text-xs">Say something…</span>}
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={listening ? stopListening : startListening}
                className={cn(
                  "flex h-14 w-14 items-center justify-center rounded-full transition-all shadow-lg",
                  listening
                    ? "bg-red-500 shadow-red-500/30 animate-pulse"
                    : "bg-gradient-to-br from-blue-500 to-purple-500 shadow-blue-500/30 hover:brightness-110"
                )}
                aria-label={listening ? "Stop" : "Start listening"}
              >
                {listening ? <MicOff className="h-6 w-6 text-white" /> : <Mic className="h-6 w-6 text-white" />}
              </button>

              {speaking && (
                <button onClick={stopSpeaking}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-slate-300 hover:text-white transition-all"
                  aria-label="Stop speaking">
                  <VolumeX className="h-5 w-5" />
                </button>
              )}
            </div>

            <p className="mt-3 text-center text-[10px] text-slate-700">
              {listening ? "Listening… speak now" : "Tap mic to start"}
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
