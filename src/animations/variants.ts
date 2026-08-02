import type { Variants, Transition } from "framer-motion";

// ─── Transitions ─────────────────────────────────────────────
export const spring:       Transition = { type:"spring", stiffness:300, damping:25 };
export const springStiff:  Transition = { type:"spring", stiffness:420, damping:32 };
export const springBouncy: Transition = { type:"spring", stiffness:200, damping:14 };
export const smoothEase:   Transition = { duration:.4,  ease:[.25,.1,.25,1] };
export const fastEase:     Transition = { duration:.18, ease:[.25,.1,.25,1] };
export const slowEase:     Transition = { duration:.65, ease:[.25,.1,.25,1] };

// ─── Fade ─────────────────────────────────────────────────────
export const fadeIn:    Variants = { hidden:{opacity:0},               visible:{opacity:1,       transition:smoothEase}, exit:{opacity:0, transition:fastEase} };
export const fadeUp:    Variants = { hidden:{opacity:0,y:22},          visible:{opacity:1,y:0,   transition:smoothEase}, exit:{opacity:0,y:-10, transition:fastEase} };
export const fadeDown:  Variants = { hidden:{opacity:0,y:-22},         visible:{opacity:1,y:0,   transition:smoothEase}, exit:{opacity:0,y:10,  transition:fastEase} };
export const fadeLeft:  Variants = { hidden:{opacity:0,x:-22},         visible:{opacity:1,x:0,   transition:smoothEase}, exit:{opacity:0,x:22,  transition:fastEase} };
export const fadeRight: Variants = { hidden:{opacity:0,x:22},          visible:{opacity:1,x:0,   transition:smoothEase}, exit:{opacity:0,x:-22, transition:fastEase} };

// ─── Scale ────────────────────────────────────────────────────
export const scaleIn:       Variants = { hidden:{opacity:0,scale:.9},  visible:{opacity:1,scale:1,transition:spring},      exit:{opacity:0,scale:.9,  transition:fastEase} };
export const scaleInLight:  Variants = { hidden:{opacity:0,scale:.96}, visible:{opacity:1,scale:1,transition:smoothEase},  exit:{opacity:0,scale:.96, transition:fastEase} };
export const scaleInBouncy: Variants = { hidden:{opacity:0,scale:.8},  visible:{opacity:1,scale:1,transition:springBouncy},exit:{opacity:0,scale:.8,  transition:fastEase} };

// ─── Slide ────────────────────────────────────────────────────
export const slideUp:    Variants = { hidden:{opacity:0,y:42},  visible:{opacity:1,y:0, transition:spring}, exit:{opacity:0,y:20, transition:fastEase} };
export const slideDown:  Variants = { hidden:{opacity:0,y:-42}, visible:{opacity:1,y:0, transition:spring}, exit:{opacity:0,y:-20,transition:fastEase} };
export const slideLeft:  Variants = { hidden:{opacity:0,x:42},  visible:{opacity:1,x:0, transition:spring}, exit:{opacity:0,x:-20,transition:fastEase} };
export const slideRight: Variants = { hidden:{opacity:0,x:-42}, visible:{opacity:1,x:0, transition:spring}, exit:{opacity:0,x:20, transition:fastEase} };

// ─── Blur scale (premium page entrance) ──────────────────────
export const blurScale: Variants = {
  hidden:  { opacity:0, scale:.94, filter:"blur(8px)" },
  visible: { opacity:1, scale:1,   filter:"blur(0px)", transition:{duration:.4,ease:[.25,.1,.25,1]} },
  exit:    { opacity:0, scale:.96, filter:"blur(4px)", transition:{duration:.2} },
};

// ─── Stagger containers ───────────────────────────────────────
export const staggerContainer: Variants = {
  hidden:  { opacity:0 },
  visible: { opacity:1, transition:{ staggerChildren:.08,  delayChildren:.1  } },
  exit:    { opacity:0, transition:{ staggerChildren:.04,  staggerDirection:-1 } },
};
export const staggerFast: Variants = {
  hidden:  { opacity:0 },
  visible: { opacity:1, transition:{ staggerChildren:.04,  delayChildren:.05 } },
};
export const staggerSlow: Variants = {
  hidden:  { opacity:0 },
  visible: { opacity:1, transition:{ staggerChildren:.14,  delayChildren:.2  } },
};
// float-in-up stagger child (use with staggerContainer)
export const staggerItem: Variants = {
  hidden:  { opacity:0, y:18 },
  visible: { opacity:1, y:0, transition:{ type:"spring", stiffness:280, damping:22 } },
};

// ─── Card hover ───────────────────────────────────────────────
export const cardHover = {
  rest:  { scale:1, y:0 },
  hover: { scale:1.025, y:-5, transition:spring },
  tap:   { scale:.98, y:0 },
};
export const cardHoverLift = {
  rest:  { scale:1, y:0,  boxShadow:"0 0 0 rgba(59,130,246,0)" },
  hover: { scale:1.03, y:-8, boxShadow:"0 24px 48px rgba(59,130,246,.18)", transition:spring },
  tap:   { scale:.97, y:0 },
};

// ─── Button ───────────────────────────────────────────────────
export const buttonHover = {
  rest:  { scale:1 },
  hover: { scale:1.04, transition:springStiff },
  tap:   { scale:.96, transition:springStiff },
};

// ─── 3-D tilt (applied inline via motion.div style) ──────────
export const tilt3D = {
  rest:  { rotateX:0, rotateY:0, scale:1 },
  hover: { scale:1.02 },
};

// ─── Magnetic (distance injected via custom() ) ──────────────
export const magneticVariant = {
  rest:  { x:0, y:0 },
  hover: (d: {x:number;y:number}) => ({ x:d.x*.3, y:d.y*.3, transition:{ type:"spring", stiffness:400, damping:30 } }),
};

// ─── Shake ────────────────────────────────────────────────────
export const shakeVariant: Variants = {
  shake: { x:[0,-7,7,-5,5,-2,2,0], transition:{ duration:.45, ease:"easeOut" } },
};

// ─── Ripple ───────────────────────────────────────────────────
export const rippleVariant: Variants = {
  hidden:  { scale:0, opacity:.6 },
  visible: { scale:4, opacity:0, transition:{ duration:.55, ease:"linear" } },
};

// ─── Page transition ──────────────────────────────────────────
export const pageTransition: Variants = {
  hidden:  { opacity:0, y:12 },
  visible: { opacity:1, y:0,  transition:{ duration:.32, ease:[.25,.1,.25,1] } },
  exit:    { opacity:0, y:-8, transition:{ duration:.18, ease:[.25,.1,.25,1] } },
};
export const pageTransitionFade: Variants = {
  hidden:  { opacity:0 },
  visible: { opacity:1, transition:{ duration:.28 } },
  exit:    { opacity:0, transition:{ duration:.18 } },
};

// ─── Misc ─────────────────────────────────────────────────────
export const listItem:     Variants = { hidden:{opacity:0,x:-10},  visible:{opacity:1,x:0,  transition:smoothEase} };
export const countUp:      Variants = { hidden:{opacity:0,y:16},   visible:{opacity:1,y:0,  transition:{duration:.5,ease:"easeOut"}} };
export const successPop:   Variants = { hidden:{scale:0,opacity:0},visible:{scale:1,opacity:1,transition:{...springBouncy,delay:.1}}, exit:{scale:0,opacity:0,transition:{duration:.2}} };
export const floatAnimation:Variants = { animate:{ y:[0,-10,0],   transition:{ duration:3, repeat:Infinity, ease:"easeInOut" } } };
export const floatSlow:    Variants  = { animate:{ y:[0,-16,0],   transition:{ duration:5, repeat:Infinity, ease:"easeInOut" } } };
export const glowPulse:    Variants  = { animate:{ boxShadow:["0 0 10px rgba(59,130,246,.2)","0 0 32px rgba(59,130,246,.5)","0 0 10px rgba(59,130,246,.2)"], transition:{ duration:2, repeat:Infinity } } };
export const pulseScale:   Variants  = { animate:{ scale:[1,1.05,1], transition:{ duration:2, repeat:Infinity, ease:"easeInOut" } } };
export const rotate:       Variants  = { animate:{ rotate:360,    transition:{ duration:20, repeat:Infinity, ease:"linear" } } };
export const rotateReverse:Variants  = { animate:{ rotate:-360,   transition:{ duration:15, repeat:Infinity, ease:"linear" } } };
export const notificationSlide:Variants = { hidden:{opacity:0,x:100,scale:.9}, visible:{opacity:1,x:0,scale:1,transition:spring}, exit:{opacity:0,x:100,scale:.9,transition:fastEase} };
export const shimmer:      Variants  = { animate:{ backgroundPosition:["200% 0","-200% 0"], transition:{ duration:1.5, repeat:Infinity, ease:"linear" } } };
