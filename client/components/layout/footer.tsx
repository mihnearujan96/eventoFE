import { Check, Shield, Sparkles, Star } from "lucide-react";
import { Link } from "react-router-dom";

const badges = [
  {
    icon: Shield,
    title: "PCI compliant",
    description: "Secure payments with bank-level encryption.",
  },
  {
    icon: Check,
    title: "Vendor verified",
    description: "Each partner reviewed by our concierge team.",
  },
  {
    icon: Star,
    title: "4.9 / 5 rating",
    description: "Loved by 12,000+ event hosts worldwide.",
  },
  {
    icon: Sparkles,
    title: "Instant holds",
    description: "Lock availability for 24 hours at checkout.",
  },
];

const footerLinks = [
  {
    heading: "Platform",
    links: [
      { label: "How EventFlow works", to: "/#workflow" },
      { label: "Vendor marketplace", to: "/#marketplace" },
      { label: "Pricing", to: "/#pricing" },
    ],
  },
  {
    heading: "Portals",
    links: [
      { label: "Client portal", to: "/client" },
      { label: "Vendor portal", to: "/vendor" },
      { label: "Admin suite", to: "/admin" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "Our story", to: "/#about" },
      { label: "Press", to: "/#press" },
      { label: "Contact", to: "/#contact" },
    ],
  },
];

export const Footer = () => (
  <footer className="border-t border-border/70 bg-gradient-to-b from-background to-muted/60">
    <div className="container py-16">
      <div className="grid gap-6 rounded-[2.5rem] bg-background/80 px-8 py-10 backdrop-blur-xl sm:grid-cols-2 lg:grid-cols-4">
        {badges.map(({ icon: Icon, title, description }) => (
          <div key={title} className="space-y-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Icon className="h-5 w-5" />
            </div>
            <p className="text-base font-semibold">{title}</p>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
        ))}
      </div>
      <div className="mt-16 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <p className="font-display text-3xl leading-tight">EventFlow</p>
          <p className="text-sm text-muted-foreground">
            EventFlow brings venues, culinary experiences, creators, and
            entertainment into a single guided booking journey. Scarcity alerts,
            transparent pricing, and concierge support keep your event on
            schedule.
          </p>
          <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">
            © {new Date().getFullYear()} EventFlow Platforms
          </p>
        </div>
        <div className="grid gap-8 sm:grid-cols-3">
          {footerLinks.map((section) => (
            <div key={section.heading} className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                {section.heading}
              </p>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {section.links.map((item) => (
                  <li key={item.label}>
                    <Link
                      className="transition hover:text-foreground"
                      to={item.to}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  </footer>
);
