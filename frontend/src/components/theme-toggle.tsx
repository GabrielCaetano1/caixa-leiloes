"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const [tema, setTema] = useState<"light" | "dark">("light");

  useEffect(() => {
    // Inicializa o estado com base no valor real presente na tag html
    const isDark = document.documentElement.classList.contains("dark");
    setTema(isDark ? "dark" : "light");
  }, []);

  const alternarTema = () => {
    if (tema === "light") {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setTema("dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setTema("light");
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full hover:bg-muted"
      onClick={alternarTema}
      aria-label="Alternar tema escuro/claro"
    >
      {tema === "light" ? (
        <Moon className="size-5 text-primary transition-all duration-300" />
      ) : (
        <Sun className="size-5 text-primary transition-all duration-300 rotate-0 scale-100" />
      )}
    </Button>
  );
}
