import { Variants, Transition } from "framer-motion";

// ─── Transitions ──────────────────────────────────────────────
export const spring: Transition = {
  type: "spring",
  stiffness: 300,
  damping: 25,
};

export const springStiff: Transition = {
  type: "spring",
  stiffness: 400,
  damping: 30,
};

export const springBouncy: Transition = {
  type: "spring",
  stiffness: 200,
  damping: 15,
};

export const smoothEase: Transition = {
  duration: 0.4,
  ease: [0.25, 0.1, 0.25, 1],
};

export const fastEase: Transition = {
  duration: 0.2,
  ease: [0.25, 0.1, 0.25, 1],
};

export const slowEase: Transition = {
  duration: 0.6,
  ease: [0.25, 0.1, 0.25, 1],
};

// ─── Fade Variants ────────────────────────────────────────────
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: smoothEase },
  exit: { opacity: 0, transition: fastEase },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: smoothEase },
  exit: { opacity: 0, y: -10, transition: fastEase },
};

export const fadeDown: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0, transition: smoothEase },
  exit: { opacity: 0, y: 10, transition: fastEase },
};

export const fadeLeft: Variants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: smoothEase },
  exit: { opacity: 0, x: 20, transition: fastEase },
};

export const fadeRight: Variants = {
  hidden: { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0, transition: smoothEase },
  exit: { opacity: 0, x: -20, transition: fastEase },
};

// ─── Scale Variants ───────────────────────────────────────────
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: spring },
  exit: { opacity: 0, scale: 0.9, transition: fastEase },
};

export const scaleInLight: Variants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: smoothEase },
  exit: { opacity: 0, scale: 0.95, transition: fastEase },
};

export const scaleInBouncy: Variants = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: { opacity: 1, scale: 1, transition: springBouncy },
  exit: { opacity: 0, scale: 0.8, transition: fastEase },
};

// ─── Slide Variants ───────────────────────────────────────────
export const slideUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: spring },
  exit: { opacity: 0, y: 20, transition: fastEase },
};

export const slideDown: Variants = {
  hidden: { opacity: 0, y: -40 },
  visible: { opacity: 1, y: 0, transition: spring },
  exit: { opacity: 0, y: -20, transition: fastEase },
};

export const slideLeft: Variants = {
  hidden: { opacity: 0, x: 40 },
  visible: { opacity: 1, x: 0, transition: spring },
  exit: { opacity: 0, x: -20, transition: fastEase },
};

export const slideRight: Variants = {
  hidden: { opacity: 0, x: -40 },
  visible: { opacity: 1, x: 0, transition: spring },
  exit: { opacity: 0, x: 20, transition: fastEase },
};

// ─── Stagger Container ────────────────────────────────────────
export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
  exit: { opacity: 0, transition: { staggerChildren: 0.05, staggerDirection: -1 } },
};

export const staggerFast: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.05,
    },
  },
};

export const staggerSlow: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.2,
    },
  },
};

// ─── Card Hover ───────────────────────────────────────────────
export const cardHover = {
  rest: { scale: 1, y: 0 },
  hover: {
    scale: 1.02,
    y: -4,
    transition: spring,
  },
  tap: { scale: 0.98, y: 0 },
};

export const cardHoverLift = {
  rest: { scale: 1, y: 0, boxShadow: "0 0 0 rgba(59, 130, 246, 0)" },
  hover: {
    scale: 1.03,
    y: -8,
    boxShadow: "0 20px 40px rgba(59, 130, 246, 0.15)",
    transition: { ...spring, duration: 0.3 },
  },
  tap: { scale: 0.97, y: 0 },
};

// ─── Button Hover ─────────────────────────────────────────────
export const buttonHover = {
  rest: { scale: 1 },
  hover: { scale: 1.03, transition: springStiff },
  tap: { scale: 0.97, transition: springStiff },
};

export const buttonRipple = {
  rest: { scale: 1 },
  hover: { scale: 1.05, transition: { duration: 0.2 } },
  tap: { scale: 0.95, transition: { duration: 0.1 } },
};

// ─── Page Transition ──────────────────────────────────────────
export const pageTransition: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] },
  },
  exit: {
    opacity: 0,
    y: -10,
    transition: { duration: 0.2, ease: [0.25, 0.1, 0.25, 1] },
  },
};

export const pageTransitionFade: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.2, ease: [0.25, 0.1, 0.25, 1] },
  },
};

// ─── List Item ────────────────────────────────────────────────
export const listItem: Variants = {
  hidden: { opacity: 0, x: -10 },
  visible: { opacity: 1, x: 0, transition: smoothEase },
};

// ─── Scale Pulse ──────────────────────────────────────────────
export const pulseScale: Variants = {
  animate: {
    scale: [1, 1.05, 1],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },
};

export const pulseGlow: Variants = {
  animate: {
    scale: [1, 1.1, 1],
    opacity: [0.5, 1, 0.5],
    transition: { duration: 3, repeat: Infinity, ease: "easeInOut" },
  },
};

// ─── Rotate ───────────────────────────────────────────────────
export const rotate: Variants = {
  animate: {
    rotate: 360,
    transition: { duration: 20, repeat: Infinity, ease: "linear" },
  },
};

export const rotateReverse: Variants = {
  animate: {
    rotate: -360,
    transition: { duration: 15, repeat: Infinity, ease: "linear" },
  },
};

// ─── Float ────────────────────────────────────────────────────
export const floatAnimation: Variants = {
  animate: {
    y: [0, -10, 0],
    transition: { duration: 3, repeat: Infinity, ease: "easeInOut" },
  },
};

export const floatSlow: Variants = {
  animate: {
    y: [0, -15, 0],
    transition: { duration: 5, repeat: Infinity, ease: "easeInOut" },
  },
};

// ─── Count Up ─────────────────────────────────────────────────
export const countUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

// ─── Glow Pulse ───────────────────────────────────────────────
export const glowPulse: Variants = {
  animate: {
    boxShadow: [
      "0 0 10px rgba(59, 130, 246, 0.2), 0 0 20px rgba(59, 130, 246, 0.1)",
      "0 0 20px rgba(59, 130, 246, 0.4), 0 0 40px rgba(59, 130, 246, 0.2)",
      "0 0 10px rgba(59, 130, 246, 0.2), 0 0 20px rgba(59, 130, 246, 0.1)",
    ],
    transition: { duration: 2, repeat: Infinity, ease: "easeInOut" },
  },
};

// ─── Success Animation ────────────────────────────────────────
export const successPop: Variants = {
  hidden: { scale: 0, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { ...springBouncy, delay: 0.1 },
  },
  exit: {
    scale: 0,
    opacity: 0,
    transition: { duration: 0.2 },
  },
};

// ─── Shimmer ──────────────────────────────────────────────────
export const shimmer: Variants = {
  animate: {
    backgroundPosition: ["200% 0", "-200% 0"],
    transition: { duration: 1.5, repeat: Infinity, ease: "linear" },
  },
};

// ─── Magnetic Button ──────────────────────────────────────────
export const magneticHover = {
  rest: { x: 0, y: 0 },
  hover: (distance: { x: number; y: number }) => ({
    x: distance.x * 0.3,
    y: distance.y * 0.3,
    transition: { type: "spring", stiffness: 400, damping: 30 },
  }),
};

// ─── Notification Slide ───────────────────────────────────────
export const notificationSlide: Variants = {
  hidden: { opacity: 0, x: 100, scale: 0.9 },
  visible: { opacity: 1, x: 0, scale: 1, transition: spring },
  exit: { opacity: 0, x: 100, scale: 0.9, transition: fastEase },
};