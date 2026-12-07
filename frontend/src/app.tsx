import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { PageTransition } from "./components/page-transition";

// Cada página vira um chunk separado: o login não baixa o código da home.
const Home = lazy(() => import("./pages/home"));
const Login = lazy(() => import("./pages/login"));
const Perfil = lazy(() => import("./pages/perfil"));

export function App() {
  const location = useLocation();
  return (
    <Suspense fallback={null}>
      <PageTransition key={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </PageTransition>
    </Suspense>
  );
}
