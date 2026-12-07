import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type Tema = "light" | "dark";

function temaAtual(): Tema {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function ThemeToggle() {
  const [tema, setTema] = useState<Tema>(temaAtual);

  const alternar = () => {
    const novo: Tema = tema === "dark" ? "light" : "dark";
    document.documentElement.classList.toggle("dark", novo === "dark");
    localStorage.setItem("theme", novo);
    setTema(novo);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative overflow-hidden rounded-full"
      onClick={alternar}
      aria-label={
        tema === "dark" ? "Mudar para o tema claro" : "Mudar para o tema escuro"
      }
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={tema}
          initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="flex"
        >
          {tema === "dark" ? (
            <Sun className="size-5" aria-hidden="true" />
          ) : (
            <Moon className="size-5" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </Button>
  );
}
