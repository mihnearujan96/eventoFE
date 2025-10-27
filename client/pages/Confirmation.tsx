import { useEffect, useMemo, useState } from "react";
import { addDays, format } from "date-fns";
import {
  ArrowLeft,
  CalendarCheck2,
  Download,
  Mail,
  Printer,
  Sparkles,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/contexts/cart-context";
import { formatCurrency } from "@/lib/utils";

type StoredPlan = {
  eventType: string;
  city: string;
  vendorFocus: string;
  budget: number;
  dateRange: {
    from: string | null;
    to: string | null;
  };
};

type ParsedPlan = {
  eventType: string;
  city: string;
  vendorFocus: string;
  budget: number;
  startDate: Date | null;
  endDate: Date | null;
};

const STORAGE_KEY = "eventflow_plan";

const parsePlan = (raw: string | null): ParsedPlan | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as StoredPlan;
    return {
      eventType: parsed.eventType,
      city: parsed.city,
      vendorFocus: parsed.vendorFocus,
      budget: parsed.budget,
      startDate: parsed.dateRange.from ? new Date(parsed.dateRange.from) : null,
      endDate: parsed.dateRange.to ? new Date(parsed.dateRange.to) : null,
    };
  } catch (error) {
    console.error("Failed to parse plan", error);
    return null;
  }
};

const formatICSDate = (date: Date) => format(date, "yyyyMMdd");
const formatICSTimestamp = (date: Date) => format(date, "yyyyMMdd'T'HHmmss'Z'");

export const Confirmation = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { state, total, clear } = useCart();
  const [plan, setPlan] = useState<ParsedPlan | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    setPlan(parsePlan(stored));
  }, []);

  const eventDateLabel = useMemo(() => {
    if (!plan?.startDate) {
      return "Dates pending";
    }
    if (!plan.endDate) {
      return format(plan.startDate, "MMM d, yyyy");
    }
    return `${format(plan.startDate, "MMM d, yyyy")} – ${format(plan.endDate, "MMM d, yyyy")}`;
  }, [plan]);

  const nextSteps = [
    "Vendors receive calendar holds and instant notifications",
    "Concierge reviews contracts within 30 minutes",
    "Guests receive branded calendar invites",
  ];

  const handleCalendarInvite = () => {
    const now = new Date();
    const start = plan?.startDate ?? addDays(new Date(), 30);
    const end = plan?.endDate ?? addDays(start, 1);
    const description = state.items.length
      ? `Confirmed vendors: ${state.items.map((item) => item.name).join(", ")}`
      : "EventFlow celebration";
    const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//EventFlow//EN\nBEGIN:VEVENT\nUID:${crypto.randomUUID()}@eventflow\nDTSTAMP:${formatICSTimestamp(now)}\nDTSTART;VALUE=DATE:${formatICSDate(start)}\nDTEND;VALUE=DATE:${formatICSDate(end)}\nSUMMARY:${plan?.eventType ?? "EventFlow Experience"}\nLOCATION:${plan?.city ?? ""}\nDESCRIPTION:${description}\nEND:VEVENT\nEND:VCALENDAR`;
    const blob = new Blob([ics], { type: "text/calendar" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "eventflow-invite.ics";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast({
      title: "Calendar invite ready",
      description: "Import the ICS file into your calendar app.",
    });
  };

  const handleEmail = () => {
    toast({
      title: "Confirmation sent",
      description:
        "Clients, vendors, and teammates received the full itinerary.",
    });
  };

  const handleDownload = () => {
    window.print();
    toast({
      title: "Download to PDF",
      description: "Use your browser's print dialog to export a PDF summary.",
    });
  };

  const handleReset = () => {
    clear();
    navigate("/");
  };

  return (
    <section className="container py-12 sm:py-16">
      <div className="flex items-center gap-2 text-xs text-muted-foreground sm:gap-3 sm:text-sm">
        <ArrowLeft className="h-4 w-4" />
        <Link
          to="/"
          className="font-semibold text-primary hover:text-primary/80"
        >
          Back to planning dashboard
        </Link>
      </div>
      <div className="mt-8 grid gap-6 rounded-[1.75rem] border border-border/60 bg-background/90 p-6 shadow-sm sm:gap-8 sm:rounded-[2.5rem] sm:p-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <div className="space-y-4">
            <Badge
              variant="secondary"
              className="rounded-full px-4 py-1 text-xs uppercase tracking-[0.35em]"
            >
              Confirmation
            </Badge>
            <h1 className="font-display text-4xl leading-tight">
              Your event is officially held in the EventFlow calendar
            </h1>
            <p className="text-sm text-muted-foreground">
              Dates are held for 24 hours while our concierge finalizes
              contracts. Vendor teams receive automatic invites and next steps.
            </p>
          </div>
          <div className="rounded-3xl border border-border/70 bg-background/95 p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <Badge variant="outline" className="rounded-full">
                {plan?.eventType ?? "Event type pending"}
              </Badge>
              <Badge variant="outline" className="rounded-full">
                {plan?.city ?? "City pending"}
              </Badge>
              <Badge variant="outline" className="rounded-full">
                Focus: {plan?.vendorFocus ?? "All vendors"}
              </Badge>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                  Event window
                </p>
                <p className="mt-2 text-lg font-semibold">{eventDateLabel}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                  Confirmed investment
                </p>
                <p className="mt-2 text-lg font-semibold">
                  {formatCurrency(total)}
                </p>
              </div>
            </div>
            <Separator className="my-6" />
            <div className="space-y-3">
              {state.items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-start justify-between gap-2 sm:gap-4"
                >
                  <div>
                    <p className="text-base font-semibold">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.vendorName} · {item.step}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
              ))}
              {state.items.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Your cart is empty. Return to the planner to add selections.
                </p>
              )}
            </div>
          </div>
          <div className="rounded-3xl bg-muted/70 p-5 text-sm text-muted-foreground sm:p-6">
            <div className="flex items-center gap-3 text-primary">
              <CalendarCheck2 className="h-5 w-5" />
              Calendar + invites
            </div>
            <ul className="mt-4 space-y-2">
              {nextSteps.map((step) => (
                <li key={step} className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-4 w-4 text-primary" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button className="rounded-full" onClick={handleCalendarInvite}>
              <CalendarCheck2 className="mr-2 h-4 w-4" /> Download calendar
              invite
            </Button>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={handleEmail}
            >
              <Mail className="mr-2 h-4 w-4" /> Resend confirmation email
            </Button>
            <Button
              variant="ghost"
              className="rounded-full"
              onClick={handleDownload}
            >
              <Printer className="mr-2 h-4 w-4" /> Download PDF summary
            </Button>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="secondary"
              className="rounded-full"
              onClick={handleReset}
            >
              Start a new event
            </Button>
            <Button
              variant="ghost"
              className="rounded-full"
              onClick={() => navigate("/client")}
            >
              View client portal
            </Button>
          </div>
        </div>
        <aside className="space-y-6 rounded-3xl border border-border/60 bg-background/95 p-5 shadow-sm sm:p-6">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              Documents
            </p>
            <div className="flex flex-col gap-3 text-sm text-muted-foreground">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 px-4 py-3 text-sm">
                <span>Master proposal.pdf</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-full"
                  onClick={handleDownload}
                >
                  <Download className="mr-2 h-4 w-4" /> Save
                </Button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 px-4 py-3 text-sm">
                <span>Vendor contracts.zip</span>
                <Button variant="ghost" size="sm" className="rounded-full">
                  <Download className="mr-2 h-4 w-4" /> Coming soon
                </Button>
              </div>
            </div>
          </div>
          <Separator />
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              Concierge team
            </p>
            <div className="rounded-2xl bg-primary/10 p-4 text-sm text-primary">
              Your dedicated concierge, Riley Bennett, is reviewing agreements
              and will reply within 30 minutes.
            </div>
            <Button
              variant="default"
              className="w-full rounded-full"
              onClick={handleEmail}
            >
              Message concierge
            </Button>
          </div>
        </aside>
      </div>
    </section>
  );
};
