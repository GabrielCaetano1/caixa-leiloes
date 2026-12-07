import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { easeOut } from "@/lib/motion";

interface AnimatedNumberProps {
  value: number;
  format?: (v: number) => string;
  className?: string;
}

/** Conta até `value` quando muda. Atualiza o DOM direto (sem re-render a cada quadro). */
export function AnimatedNumber({
  value,
  format = (v) => Math.round(v).toLocaleString("pt-BR"),
  className,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const anterior = useRef(0);
  const reduzir = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduzir) {
      el.textContent = format(value);
      anterior.current = value;
      return;
    }
    const controle = animate(anterior.current, value, {
      duration: 0.9,
      ease: easeOut,
      onUpdate: (v) => {
        el.textContent = format(v);
      },
      onComplete: () => {
        anterior.current = value;
      },
    });
    return () => controle.stop();
  }, [value, format, reduzir]);

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}
