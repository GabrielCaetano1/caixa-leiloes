import "@testing-library/jest-dom/vitest";

// jsdom não implementa matchMedia (usado pelo tema).
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

import { configure } from "@testing-library/react";

// As páginas são carregadas com lazy(); em máquina carregada o chunk pode levar mais de 1 s (padrão).
configure({ asyncUtilTimeout: 4000 });
