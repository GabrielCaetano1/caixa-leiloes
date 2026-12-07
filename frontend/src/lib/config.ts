/** URL base da API Java (sem barra no final). Defina VITE_API_URL em .env.local; o padrão é o backend local. */
export const API_URL = (
  import.meta.env.VITE_API_URL ?? "http://localhost:8080"
).replace(/\/+$/, "");
