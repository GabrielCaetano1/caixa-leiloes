import type { Transition, Variants } from "motion/react";

/** Curva "expo out": entra rápido e assenta devagar. Boa para entradas de elementos. */
export const easeOut = [0.22, 1, 0.36, 1] as const;

export const spring: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 32,
};
export const softSpring: Transition = {
  type: "spring",
  stiffness: 220,
  damping: 26,
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: easeOut } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.3, ease: "easeOut" } },
};

/** Container que revela os filhos em sequência (use com `variants={fadeUp}` nos filhos). */
export function stagger(intervalo = 0.05, atraso = 0): Variants {
  return {
    hidden: {},
    show: { transition: { staggerChildren: intervalo, delayChildren: atraso } },
  };
}
