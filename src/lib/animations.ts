export const TRANSITION_SMOOTH = {
  duration: 0.8,
  ease: [0.16, 1, 0.3, 1],
};

export const FADE_UP = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: TRANSITION_SMOOTH,
};

export const FADE_IN = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true },
  transition: TRANSITION_SMOOTH,
};

export const FADE_LEFT = {
  initial: { opacity: 0, x: -20 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true },
  transition: TRANSITION_SMOOTH,
};

export const FADE_RIGHT = {
  initial: { opacity: 0, x: 20 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true },
  transition: TRANSITION_SMOOTH,
};

export const STAGGER_CHILDREN = {
  transition: {
    staggerChildren: 0.1,
  },
};
