import { motion } from "motion/react";
import type { ReactNode } from "react";
import { easeOut } from "@/lib/motion";

/** Só entrada (sem animação de saída, para nunca atrasar a navegação). Entrada suave de página (opacidade + 8px de deslocamento). Curta o bastante para nunca bloquear cliques. */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: easeOut }}
      className="flex flex-1 flex-col"
    >
      {children}
    </motion.div>
  );
}
