"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { WifiOff } from "lucide-react";

export function OfflineBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const onOffline = () => setOffline(true);
    const onOnline  = () => setOffline(false);
    // Check initial state
    if (typeof window !== "undefined" && !window.navigator.onLine) setOffline(true);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online",  onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online",  onOnline);
    };
  }, []);

  return (
    <AnimatePresence>
      {offline && (
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0,   opacity: 1 }}
          exit={{    y: -40, opacity: 0 }}
          className="fixed left-0 right-0 top-0 z-[9999] flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-red-600 px-4 py-2 text-xs font-bold text-white shadow-lg"
          role="alert"
          aria-live="assertive"
        >
          <WifiOff className="h-3.5 w-3.5 shrink-0" />
          You are offline. Some features may not work.
        </motion.div>
      )}
    </AnimatePresence>
  );
}
