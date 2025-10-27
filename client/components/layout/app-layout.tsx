import { Outlet } from "react-router-dom";

import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export const AppLayout = () => (
  <div className="flex min-h-screen flex-col bg-gradient-to-b from-background via-background/95 to-muted/40">
    <Header />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);
