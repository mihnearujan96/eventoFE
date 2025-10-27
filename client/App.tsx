import "./global.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { AppLayout } from "@/components/layout/app-layout";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/auth-context";
import { CartProvider } from "@/contexts/cart-context";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { PortalPlaceholder } from "./pages/PortalPlaceholder";
import { Confirmation } from "./pages/Confirmation";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <CartProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route element={<AppLayout />}>
                <Route index element={<Index />} />
                <Route
                  path="client"
                  element={<PortalPlaceholder mode="client" />}
                />
                <Route
                  path="vendor"
                  element={<PortalPlaceholder mode="vendor" />}
                />
                <Route
                  path="admin"
                  element={<PortalPlaceholder mode="admin" />}
                />
                <Route
                  path="checkout"
                  element={<PortalPlaceholder mode="checkout" />}
                />
                <Route path="confirmation" element={<Confirmation />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </CartProvider>
    </AuthProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
