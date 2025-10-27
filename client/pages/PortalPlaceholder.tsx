import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CalendarCheck2,
  Compass,
  LayoutDashboard,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const copy = {
  client: {
    title: "Client Portal",
    subtitle:
      "Track your event timeline, vendor commitments, and budget in real time.",
    items: [
      "Dynamic task boards and milestone reminders",
      "Budget guardrails with actual vs. projected insights",
      "Document hub with NDAs, menus, and proposals",
      "Integrated messaging across all vendors",
    ],
    gradient: "from-primary/10 via-primary/5 to-transparent",
  },
  vendor: {
    title: "Vendor Portal",
    subtitle:
      "Update availability, publish premium packages, and capture high-intent leads.",
    items: [
      "Availability calendar synced with your tools",
      "Menu + package builder with seasonal pricing",
      "Live pipeline of inquiries and bookings",
      "Performance analytics and payout tracking",
    ],
    gradient: "from-secondary/15 via-secondary/5 to-transparent",
  },
  admin: {
    title: "Admin Console",
    subtitle:
      "Approve vendors, manage geographies, promos, and platform analytics.",
    items: [
      "Vendor vetting workflows with compliance checklist",
      "City + category management and waitlists",
      "User management with role controls",
      "Revenue dashboards and real-time platform health",
    ],
    gradient: "from-primary/20 via-secondary/10 to-transparent",
  },
  checkout: {
    title: "Secure Checkout",
    subtitle:
      "Review vendor holds, contracts, and deliverables before confirming.",
    items: [
      "Smart scheduling to avoid conflicts and double bookings",
      "Instant PDF proposal with payment schedule",
      "eSignature-ready agreements for each vendor",
      "Concierge review within 30 minutes",
    ],
    gradient: "from-emerald-200/40 via-primary/10 to-transparent",
  },
} as const;

type Mode = keyof typeof copy;

type PortalPlaceholderProps = {
  mode: Mode;
};

export const PortalPlaceholder = ({ mode }: PortalPlaceholderProps) => {
  const section = copy[mode];

  const icon = () => {
    switch (mode) {
      case "client":
        return <CalendarCheck2 className="h-6 w-6" />;
      case "vendor":
        return <Compass className="h-6 w-6" />;
      case "admin":
        return <LayoutDashboard className="h-6 w-6" />;
      case "checkout":
        return <CalendarCheck2 className="h-6 w-6" />;
      default:
        return null;
    }
  };

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-muted/40" />
      <div className="container relative flex min-h-[55vh] flex-col justify-center py-12 sm:py-16">
        <div className="flex items-center gap-3 text-xs text-muted-foreground sm:text-sm">
          <ArrowLeft className="h-4 w-4" />
          <Link
            to="/"
            className="font-semibold text-primary hover:text-primary/80"
          >
            Return to homepage
          </Link>
        </div>
        <div className="mt-6 max-w-3xl space-y-6 rounded-[1.75rem] bg-background/90 p-7 shadow-xl backdrop-blur-xl sm:rounded-[2.5rem] sm:p-10">
          <div className="flex flex-wrap items-center gap-4">
            <div
              className={cn(
                "grid h-11 w-11 place-items-center rounded-2xl bg-primary text-primary-foreground sm:h-12 sm:w-12",
                mode === "vendor" && "bg-secondary text-secondary-foreground",
              )}
            >
              {icon()}
            </div>
            <div>
              <h1 className="font-display text-3xl leading-tight sm:text-4xl">
                {section.title}
              </h1>
              <p className="text-sm text-muted-foreground sm:text-base">
                {section.subtitle}
              </p>
            </div>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {section.items.map((item) => (
              <li
                key={item}
                className="rounded-2xl border border-border/80 bg-gradient-to-br from-background/60 to-background/20 p-4 text-sm text-muted-foreground"
              >
                {item}
              </li>
            ))}
          </ul>
          <Button asChild size="lg" className="rounded-full">
            <Link to="/">Notify me when live</Link>
          </Button>
        </div>
        <div
          className={cn(
            "pointer-events-none absolute -top-16 right-[-30%] h-52 w-52 rounded-full blur-3xl sm:-top-20 sm:right-[-10%] sm:h-72 sm:w-72",
            "bg-gradient-to-br",
            section.gradient,
          )}
        />
      </div>
    </section>
  );
};
