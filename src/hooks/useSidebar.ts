"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "codementor_sidebar_expanded";

function getInitialExpanded() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(STORAGE_KEY) === "true";
}

export function useSidebar() {
  const [isExpanded, setIsExpanded] = useState(getInitialExpanded);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, String(isExpanded));
  }, [isExpanded]);

  return {
    isExpanded,
    isMobileOpen,
    openMobile: () => setIsMobileOpen(true),
    closeMobile: () => setIsMobileOpen(false),
    toggleSidebar: () => setIsExpanded((value) => !value),
    setExpanded: setIsExpanded,
  };
}
