"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const CAROUSEL_IMAGES = [
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80"
];

export function LoginCardSwap() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isSwapping, setIsSwapping] = useState(false);

  const total = CAROUSEL_IMAGES.length;

  const handleNext = () => {
    if (isSwapping) return;
    setIsSwapping(true);
    setTimeout(() => {
      setCurrentSlide((prev) => (prev + 1) % total);
      setIsSwapping(false);
    }, 600); // tempo de animação correspondente ao transition duration
  };

  useEffect(() => {
    const timer = setInterval(() => {
      handleNext();
    }, 4500);
    return () => clearInterval(timer);
  }, [isSwapping]);

  return (
    <div className="relative flex aspect-square w-full max-w-md items-center justify-center select-none pt-6">
      <div className="relative h-[320px] w-[320px] md:h-[350px] md:w-[350px]">
        {CAROUSEL_IMAGES.map((url, index) => {
          // Calcula a posição na pilha (0 = topo, 1 = meio, 2 = fundo)
          let position = (index - currentSlide + total) % total;
          const isTopCard = index === currentSlide;

          if (isSwapping) {
            if (position === 0) {
              // Permanece na posição 0 para fazer o slide-out
            } else {
              // Outros antecipam sua nova posição
              position = (index - (currentSlide + 1) + total) % total;
            }
          }

          // Estilos dinâmicos da pilha física de cartões
          let styleClass = "";
          if (position === 0) {
            if (isSwapping && isTopCard) {
              styleClass = "translate-x-[125%] rotate-[12deg] opacity-0 scale-95 z-30 pointer-events-none";
            } else {
              styleClass = "translate-x-0 rotate-0 scale-100 z-20 opacity-100";
            }
          } else if (position === 1) {
            styleClass = "-translate-y-4 scale-93 -rotate-2 z-10 opacity-80";
          } else {
            styleClass = "-translate-y-8 scale-86 rotate-2 z-0 opacity-40";
          }

          return (
            <div
              key={url}
              onClick={isTopCard && !isSwapping ? handleNext : undefined}
              className={cn(
                "absolute inset-0 rounded-2xl overflow-hidden shadow-2xl transition-all duration-600 ease-out cursor-pointer border border-border/10 bg-card",
                styleClass
              )}
            >
              <img
                className="h-full w-full object-cover pointer-events-none"
                alt={`Imagem do imóvel ${index + 1}`}
                src={url}
              />
              {/* Overlay sutil para as cartas de trás */}
              {position > 0 && (
                <div className="absolute inset-0 bg-black/10 dark:bg-black/30 transition-opacity pointer-events-none" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
