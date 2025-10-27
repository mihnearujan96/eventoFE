import { useMemo, useState } from "react";
import { addDays, format } from "date-fns";
import { DateRange } from "react-day-picker";
import {
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  Flame,
  MapPin,
  ShieldCheck,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/contexts/cart-context";
import { cn, formatCurrency } from "@/lib/utils";

const EVENT_TYPES = [
  "Luxury Wedding",
  "Corporate Summit",
  "Brand Launch",
  "Black-Tie Gala",
  "Executive Retreat",
] as const;

const CITIES = [
  "New York, NY",
  "Los Angeles, CA",
  "Chicago, IL",
  "Miami, FL",
  "Austin, TX",
] as const;

const VENDOR_FOCUS = [
  "Luxury venues",
  "Culinary experiences",
  "Cinematic storytellers",
  "Live entertainment",
  "Immersive extras",
] as const;

type StepOption = {
  id: string;
  name: string;
  vendorName: string;
  price: number;
  coverage: string;
  rating: number;
  reviews: number;
  availability: string;
  scarcity: string;
  tags: string[];
};

type FlowStep = {
  key: string;
  stepLabel: string;
  title: string;
  description: string;
  vendors: StepOption[];
};

const FLOW_STEPS: FlowStep[] = [
  {
    key: "venue",
    stepLabel: "Venue & Spaces",
    title: "Venue / Restaurant",
    description:
      "Select a venue that aligns with your guest count, ambiance, and technology needs." +
      " EventFlow verifies capacity, layout, and exclusive partner perks for every space.",
    vendors: [
      {
        id: "aurora-ballroom",
        name: "Aurora Ballroom",
        vendorName: "Luxe Collective",
        price: 12500,
        coverage: "Up to 280 guests · Lower Manhattan waterfront",
        rating: 4.9,
        reviews: 182,
        availability: "Only 2 Saturdays left in May",
        scarcity: "Prime weekends on hold for 18 hours",
        tags: ["Waterfront", "In-house AV", "Private suites"],
      },
      {
        id: "skyline-conservatory",
        name: "Skyline Conservatory",
        vendorName: "Echelon Venues",
        price: 9800,
        coverage: "Floor-to-ceiling glass · Midtown skyline view",
        rating: 4.8,
        reviews: 139,
        availability: "Golden hour holds available Jun 7-8",
        scarcity: "High demand · Couples viewing now",
        tags: ["Sunset ready", "On-site planner", "Late-night license"],
      },
      {
        id: "atelier-terrace",
        name: "Atelier Terrace",
        vendorName: "Maison Alaire",
        price: 7600,
        coverage: "Open-air rooftop · 180 guests",
        rating: 4.7,
        reviews: 96,
        availability: "Weekday soirées 20% incentive",
        scarcity: "Inquiry surge · Hold expires tonight",
        tags: ["Rooftop", "Heated canopy", "Chef tasting"],
      },
    ],
  },
  {
    key: "catering",
    stepLabel: "Catering & Menu",
    title: "Catering / Menu",
    description:
      "Curate culinary experiences with Michelin-trained teams, signature stations, and premium beverage programs.",
    vendors: [
      {
        id: "solstice-culinary-studio",
        name: "Solstice Culinary Studio",
        vendorName: "Chef Amara Wells",
        price: 11500,
        coverage: "Seasonal six-course tasting · Beverage pairing",
        rating: 5,
        reviews: 204,
        availability: "Launching spring artisan menu May 12",
        scarcity: "Menu preview slots down to 3",
        tags: ["Tasting menu", "Mixology", "Dietary concierge"],
      },
      {
        id: "ember-and-vine",
        name: "Ember & Vine",
        vendorName: "Chef Luca Moretti",
        price: 8900,
        coverage: "Live fire stations · 3 sommeliers",
        rating: 4.9,
        reviews: 171,
        availability: "Fire garden pop-up June 14",
        scarcity: "Weekend tastings booking fast",
        tags: ["Interactive", "Sommelier", "Open fire"],
      },
      {
        id: "celeste-confections",
        name: "Celeste Confections",
        vendorName: "Maison Celeste",
        price: 4200,
        coverage: "Gastronomy dessert studio · Midnight petit fours",
        rating: 4.8,
        reviews: 118,
        availability: "Sugar art masterclass add-on",
        scarcity: "Only 1 master chocolatier slot",
        tags: ["Dessert lab", "Edible art", "Vegan luxe"],
      },
    ],
  },
  {
    key: "media",
    stepLabel: "Photo & Video",
    title: "Photo / Video",
    description:
      "Capture cinematic narratives with hybrid photo + film crews, drone coverage, and same-day edits for your guests.",
    vendors: [
      {
        id: "alchemy-frames",
        name: "Alchemy Frames",
        vendorName: "Noir Studios",
        price: 6200,
        coverage: "Fine art photo + 4K film · Same-day trailer",
        rating: 4.9,
        reviews: 142,
        availability: "Dawn rooftop session slots open",
        scarcity: "Popular with fashion houses this season",
        tags: ["Editorial", "Drone", "Same-day edit"],
      },
      {
        id: "kinetic-moments",
        name: "Kinetic Moments",
        vendorName: "FrameForge",
        price: 5400,
        coverage: "Documentary style · Guest interview booth",
        rating: 4.8,
        reviews: 131,
        availability: "June documentary add-ons 50% reserved",
        scarcity: "Story editors reviewing proposals now",
        tags: ["Documentary", "Audio lounge", "Archive"],
      },
      {
        id: "luminous-reel",
        name: "Luminous Reel",
        vendorName: "Celestine Media",
        price: 4850,
        coverage: "8K cinema · Highlight reel in 48 hours",
        rating: 4.7,
        reviews: 98,
        availability: "Holographic guestbook beta access",
        scarcity: "Limited beta invitations",
        tags: ["8K", "Holographic", "Express edit"],
      },
    ],
  },
  {
    key: "music",
    stepLabel: "Music & Entertainment",
    title: "Music / Entertainment",
    description:
      "Design unforgettable atmosphere with live ensembles, curated DJ sets, interactive performers, and immersive lighting shows.",
    vendors: [
      {
        id: "opus-ensemble",
        name: "Opus Ensemble",
        vendorName: "Symphonia Group",
        price: 5100,
        coverage: "Eight-piece modern strings + DJ fusion",
        rating: 5,
        reviews: 167,
        availability: "Spring twilight concerts available",
        scarcity: "Most-requested ensemble · 1 hold left",
        tags: ["Strings", "DJ fusion", "Live transitions"],
      },
      {
        id: "pulse-dj-collective",
        name: "Pulse DJ Collective",
        vendorName: "Resonance Co.",
        price: 3600,
        coverage: "Dual DJ + percussion · Cold spark show",
        rating: 4.8,
        reviews: 153,
        availability: "May dance floor takeovers 80% full",
        scarcity: "Add-on LED wall promo ends soon",
        tags: ["Club energy", "Live remix", "Lighting"],
      },
      {
        id: "aerial-illume",
        name: "Aerial Illume",
        vendorName: "Gravity Studios",
        price: 4200,
        coverage: "Aerialists + projection mapped stage",
        rating: 4.9,
        reviews: 94,
        availability: "Rehearsal previews next Tuesday",
        scarcity: "High inquiry volume this week",
        tags: ["Cirque", "Projection", "Grand reveal"],
      },
    ],
  },
  {
    key: "extras",
    stepLabel: "Extras & Experiences",
    title: "Extras",
    description:
      "Elevate guest experience with signature extras: wellness lounges, scent branding, fireworks, or luxury transportation.",
    vendors: [
      {
        id: "aurora-fireworks",
        name: "Aurora Fireworks",
        vendorName: "Nova Pyrotechnics",
        price: 2900,
        coverage: "Synchronized fireworks + drone show",
        rating: 4.9,
        reviews: 101,
        availability: "City permits pre-approved for June",
        scarcity: "Permit window closes in 48 hours",
        tags: ["Fireworks", "Drone", "Permit ready"],
      },
      {
        id: "velvet-lounge",
        name: "Velvet Recovery Lounge",
        vendorName: "Revive Wellness",
        price: 2400,
        coverage: "Wellness lounge + IV hydration",
        rating: 4.8,
        reviews: 88,
        availability: "Concierge therapists hold May 20",
        scarcity: "Therapist roster nearly full",
        tags: ["Wellness", "Hydration", "Concierge"],
      },
      {
        id: "signature-scent-lab",
        name: "Signature Scent Lab",
        vendorName: "Aroma Atelier",
        price: 1800,
        coverage: "Custom fragrance + gifting station",
        rating: 4.7,
        reviews: 73,
        availability: "Batch production slot June 1",
        scarcity: "Custom bottles limited to 150",
        tags: ["Branding", "Favors", "Immersive"],
      },
    ],
  },
];

type StepStatus = "pending" | "complete" | "skipped" | "have";

const defaultStatuses = FLOW_STEPS.reduce<Record<string, StepStatus>>(
  (acc, step) => {
    acc[step.key] = "pending";
    return acc;
  },
  {},
);

const MARKETPLACE_FEATURES = [
  {
    title: "Concierge-vetted venues",
    description:
      "Spaces undergo 42-point inspection for acoustics, flow, and backup plans.",
    stat: "280+",
    label: "Ready for bookings",
  },
  {
    title: "Exclusive culinary talent",
    description:
      "Work directly with Michelin alumni and bespoke mixology teams.",
    stat: "160",
    label: "Chef & bar partners",
  },
  {
    title: "Performance analytics",
    description:
      "Vendors monitor leads, conversions, and capacity in real time.",
    stat: "94%",
    label: "On-time execution",
  },
];

const TESTIMONIALS = [
  {
    name: "Jordan Blake",
    role: "Founder, Aria Biotech",
    quote:
      "EventFlow streamlined our summit planning. Venues, culinary, and entertainment all confirmed in under a week with concierge support at every step.",
  },
  {
    name: "Sophia Mendoza",
    role: "Creative Director, Lune Atelier",
    quote:
      "Vendors loved the portal: real-time messages, asset sharing, and analytics in one dashboard. We felt in control and inspired.",
  },
  {
    name: "Marcus Lee",
    role: "General Manager, Skyline Conservatory",
    quote:
      "The vendor portal is a revelation—calendar holds, dynamic pricing, and verified leads doubled our conversion rate.",
  },
];

const PRICING = [
  {
    tier: "Essential",
    price: "$0",
    details: [
      "Access curated marketplace",
      "Schedule vendor consults",
      "Hold dates for 24 hours",
    ],
  },
  {
    tier: "Signature",
    price: "$349",
    details: [
      "Dedicated concierge planner",
      "Advanced budget guardrails",
      "Vendor contract audit",
    ],
    highlighted: true,
  },
  {
    tier: "Executive",
    price: "Custom",
    details: [
      "Multi-city orchestration",
      "VIP guest logistics",
      "White-glove onsite crew",
    ],
  },
];

export default function Index() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { addItem, state, totalsByStep, count, total } = useCart();

  const [eventType, setEventType] = useState<(typeof EVENT_TYPES)[number]>(
    EVENT_TYPES[0],
  );
  const [city, setCity] = useState<(typeof CITIES)[number]>(CITIES[0]);
  const [vendorFocus, setVendorFocus] = useState<(typeof VENDOR_FOCUS)[number]>(
    VENDOR_FOCUS[0],
  );
  const [budget, setBudget] = useState("75000");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: addDays(new Date(), 45),
    to: addDays(new Date(), 47),
  });
  const [stepIndex, setStepIndex] = useState(0);
  const [statuses, setStatuses] =
    useState<Record<string, StepStatus>>(defaultStatuses);

  const activeStep = FLOW_STEPS[stepIndex];
  const formattedRange = useMemo(() => {
    if (!dateRange?.from) return "Select dates";
    if (!dateRange.to) return format(dateRange.from, "MMM d, yyyy");
    return `${format(dateRange.from, "MMM d")} – ${format(dateRange.to, "MMM d, yyyy")}`;
  }, [dateRange]);

  const completionCount = useMemo(
    () =>
      Object.values(statuses).filter(
        (status) => status === "complete" || status === "have",
      ).length,
    [statuses],
  );
  const progress = Math.round((completionCount / FLOW_STEPS.length) * 100);

  const scarcityMessage = useMemo(() => {
    const cityName = city.split(",")[0];
    return `Only ${Math.max(2, 6 - completionCount)} prime weekends left in ${cityName}`;
  }, [city, completionCount]);

  const handleNext = () => {
    if (stepIndex < FLOW_STEPS.length - 1) {
      setStepIndex((prev) => prev + 1);
    } else {
      navigate("/checkout");
    }
  };

  const persistPlan = () => {
    try {
      const payload = {
        eventType,
        city,
        vendorFocus,
        budget: Number(budget || "0"),
        dateRange: {
          from: dateRange?.from?.toISOString() ?? null,
          to: dateRange?.to?.toISOString() ?? null,
        },
      };
      localStorage.setItem("eventflow_plan", JSON.stringify(payload));
    } catch (error) {
      console.error("Failed to store plan", error);
    }
  };

  const handleStatusUpdate = (stepKey: string, status: StepStatus) => {
    setStatuses((prev) => ({
      ...prev,
      [stepKey]: status,
    }));
  };

  const handleAddToCart = (option: StepOption) => {
    const exists = state.items.some((item) => item.id === option.id);
    if (exists) {
      toast({
        title: "Already added",
        description: `${option.name} is already in your cart.`,
      });
      return;
    }

    persistPlan();
    addItem({
      id: option.id,
      name: option.name,
      category: activeStep.title,
      vendorId: option.id,
      vendorName: option.vendorName,
      price: option.price,
      quantity: 1,
      step: activeStep.stepLabel,
      coverage: option.coverage,
    });

    handleStatusUpdate(activeStep.key, "complete");
    toast({
      title: `${option.name} added`,
      description: "Hold confirmed for 24 hours while you finalize the plan.",
    });
    setTimeout(handleNext, 250);
  };

  const markAndAdvance = (status: StepStatus) => {
    handleStatusUpdate(activeStep.key, status);
    handleNext();
  };

  const heroStats = [
    {
      icon: <Star className="h-5 w-5" />,
      value: "4.9/5",
      label: "Average host rating",
    },
    {
      icon: <Users className="h-5 w-5" />,
      value: "12k+",
      label: "Events powered",
    },
    {
      icon: <TrendingUp className="h-5 w-5" />,
      value: "92%",
      label: "Vendors confirm in 24h",
    },
  ];

  return (
    <div className="space-y-20 pb-16 sm:space-y-24 sm:pb-20 lg:space-y-28 lg:pb-24">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-background to-background" />
        <div className="absolute right-[-35%] top-[-30%] h-56 w-56 rounded-full bg-primary/30 blur-3xl sm:right-[-15%] sm:top-[-25%] sm:h-72 sm:w-72" />
        <div className="relative container grid gap-8 py-14 sm:gap-10 sm:py-16 lg:gap-12 lg:py-24 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-8">
            <Badge
              variant="secondary"
              className="rounded-full px-4 py-1 text-primary"
            >
              {scarcityMessage}
            </Badge>
            <div className="space-y-6">
              <h1 className="font-display text-5xl leading-tight sm:text-6xl">
                The fastest way to orchestrate your entire event
              </h1>
              <p className="text-lg text-muted-foreground">
                EventFlow brings venues, culinary teams, photo/video artists,
                entertainment, and immersive extras together in a single guided
                booking journey.
              </p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-primary" />{" "}
                  Concierge-vetted vendors
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-primary" /> Contracts +
                  payouts protected
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {heroStats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-3xl border border-border/70 bg-background/80 p-5 shadow-sm"
                >
                  <div className="flex items-center gap-2 text-primary">
                    {stat.icon}
                    <span className="text-xl font-semibold">{stat.value}</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[2rem] border border-border/70 bg-background/90 p-6 shadow-2xl backdrop-blur sm:rounded-[2.5rem] sm:p-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="font-display text-2xl">Design your event</p>
                <p className="text-sm text-muted-foreground">
                  Choose focus areas and instantly match with availability
                  across top vendors.
                </p>
              </div>
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-muted-foreground">
                      Event type
                    </label>
                    <Select
                      value={eventType}
                      onValueChange={(value) =>
                        setEventType(value as (typeof EVENT_TYPES)[number])
                      }
                    >
                      <SelectTrigger className="rounded-2xl">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                        {EVENT_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-muted-foreground">
                      City
                    </label>
                    <Select
                      value={city}
                      onValueChange={(value) =>
                        setCity(value as (typeof CITIES)[number])
                      }
                    >
                      <SelectTrigger className="rounded-2xl">
                        <SelectValue placeholder="Select city" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                        {CITIES.map((option) => (
                          <SelectItem key={option} value={option}>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-muted-foreground">
                      Target budget
                    </label>
                    <Input
                      value={budget}
                      onChange={(event) =>
                        setBudget(event.target.value.replace(/[^0-9]/g, ""))
                      }
                      className="rounded-2xl"
                      placeholder="75000"
                      inputMode="numeric"
                    />
                    <p className="text-xs text-muted-foreground">
                      Estimated investment:{" "}
                      {formatCurrency(Number(budget || "0"))}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-semibold text-muted-foreground">
                      Dates
                    </label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full justify-between rounded-2xl font-normal"
                        >
                          <span>{formattedRange}</span>
                          <CalendarDays className="h-4 w-4 text-primary" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto rounded-3xl border-border bg-background/95 p-0 shadow-xl">
                        <Calendar
                          initialFocus
                          mode="range"
                          selected={dateRange}
                          onSelect={setDateRange}
                          numberOfMonths={2}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-muted-foreground">
                    Focus for recommendations
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {VENDOR_FOCUS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setVendorFocus(item)}
                        className={cn(
                          "rounded-full border border-border px-3 py-1.5 text-xs font-semibold",
                          vendorFocus === item &&
                            "border-primary bg-primary/10 text-primary",
                        )}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <Button
                size="lg"
                className="w-full rounded-full"
                onClick={() => {
                  persistPlan();
                  setStepIndex(0);
                  window.location.hash = "workflow";
                }}
              >
                Build my event plan
              </Button>
              <div className="flex items-center gap-3 rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground">
                <MapPin className="h-5 w-5 text-primary" /> Concierge planners
                in {city.split(",")[0]} reply in under 20 minutes.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="workflow" className="container space-y-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-3">
            <Badge
              variant="outline"
              className="rounded-full px-4 py-1 text-xs uppercase tracking-[0.35em]"
            >
              Guided flow
            </Badge>
            <h2 className="font-display text-4xl leading-tight">
              Five-step concierge booking with real-time availability
            </h2>
            <p className="max-w-2xl text-lg text-muted-foreground">
              Navigate each stage with curated recommendations, verified
              availability, and concierge assistance. Add to cart, skip, or mark
              completed with confidence.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-full border border-border/70 bg-background/70 px-5 py-3 text-sm">
            <CheckCircle2 className="h-5 w-5 text-primary" /> {progress}% of
            flow complete
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] xl:grid-cols-[0.7fr_1.3fr]">
          <div className="space-y-4 rounded-[1.75rem] border border-border/60 bg-background/80 p-4 shadow-sm sm:rounded-[2.5rem] sm:p-6">
            {FLOW_STEPS.map((step, index) => {
              const status = statuses[step.key];
              const isActive = index === stepIndex;
              const totalForStep = totalsByStep[step.stepLabel] ?? 0;
              return (
                <button
                  key={step.key}
                  onClick={() => setStepIndex(index)}
                  className={cn(
                    "w-full rounded-2xl border border-transparent px-4 py-3 text-left transition",
                    isActive && "border-primary bg-primary/5",
                  )}
                  type="button"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                        Step {index + 1}
                      </p>
                      <p className="mt-1 text-lg font-semibold">{step.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {totalForStep > 0
                          ? `${formatCurrency(totalForStep)} secured`
                          : "Awaiting selection"}
                      </p>
                    </div>
                    <Badge
                      variant={
                        status === "complete"
                          ? "default"
                          : status === "have"
                            ? "secondary"
                            : status === "skipped"
                              ? "outline"
                              : "outline"
                      }
                      className="rounded-full px-3"
                    >
                      {status === "complete"
                        ? "Added"
                        : status === "have"
                          ? "Covered"
                          : status === "skipped"
                            ? "Skipped"
                            : "Pending"}
                    </Badge>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-6 rounded-[1.75rem] border border-border/60 bg-background/80 p-6 shadow-sm sm:rounded-[2.5rem] sm:p-8">
              <div className="flex items-start justify-between gap-6">
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                    Step {stepIndex + 1}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl">
                    {activeStep.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {activeStep.description}
                  </p>
                </div>
                <div className="rounded-full bg-primary/10 px-4 py-2 text-xs font-semibold text-primary">
                  {activeStep.vendors.length} matches
                </div>
              </div>
              <div className="space-y-4">
                {activeStep.vendors.map((vendor) => {
                  const inCart = state.items.some(
                    (item) => item.id === vendor.id,
                  );
                  return (
                    <div
                      key={vendor.id}
                      className="rounded-3xl border border-border/60 bg-background/90 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <h4 className="text-xl font-semibold">
                              {vendor.name}
                            </h4>
                            <Badge variant="secondary" className="rounded-full">
                              {vendor.vendorName}
                            </Badge>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Star className="h-4 w-4 text-primary" />
                              {vendor.rating.toFixed(1)} · {vendor.reviews}{" "}
                              reviews
                            </span>
                            <span>{vendor.coverage}</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {vendor.tags.map((tag) => (
                              <Badge
                                key={tag}
                                variant="outline"
                                className="rounded-full text-xs"
                              >
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-3 text-right">
                          <p className="text-lg font-semibold">
                            {formatCurrency(vendor.price)}
                          </p>
                          <p className="flex items-center gap-2 text-xs text-primary">
                            <Flame className="h-4 w-4" /> {vendor.availability}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <ShieldCheck className="h-4 w-4 text-primary" />{" "}
                            {vendor.scarcity}
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="rounded-full"
                              onClick={() => handleAddToCart(vendor)}
                              disabled={inCart}
                            >
                              {inCart ? "In cart" : "Add to cart"}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="rounded-full"
                            >
                              Check availability
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-4">
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => markAndAdvance("skipped")}
                >
                  Skip for now
                </Button>
                <Button
                  variant="ghost"
                  className="rounded-full"
                  onClick={() => markAndAdvance("have")}
                >
                  I already have this covered
                </Button>
                <Button className="rounded-full" onClick={handleNext}>
                  Next step <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
            <aside className="space-y-5 rounded-[1.75rem] border border-border/60 bg-background/90 p-5 shadow-sm lg:sticky lg:top-28 lg:h-fit lg:rounded-[2.5rem] lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.25em] text-muted-foreground">
                    My cart
                  </p>
                  <p className="text-2xl font-semibold">{count} selections</p>
                </div>
                <Badge variant="secondary" className="rounded-full">
                  {formatCurrency(total)}
                </Badge>
              </div>
              <Separator />
              <div className="space-y-3 text-sm">
                {FLOW_STEPS.map((step) => (
                  <div
                    key={step.key}
                    className="flex items-center justify-between"
                  >
                    <span className="text-muted-foreground">{step.title}</span>
                    <span className="font-medium">
                      {totalsByStep[step.stepLabel]
                        ? formatCurrency(totalsByStep[step.stepLabel])
                        : "—"}
                    </span>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="rounded-2xl bg-muted/70 p-4 text-sm text-muted-foreground">
                Checkout to send vendor holds, generate calendar invites, and
                receive a signed PDF summary automatically.
              </div>
              <Button
                className="w-full rounded-full"
                size="lg"
                onClick={() => navigate("/checkout")}
              >
                Review and checkout
              </Button>
            </aside>
          </div>
        </div>
      </section>

      <section id="marketplace" className="container space-y-10 sm:space-y-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-3">
            <Badge
              variant="secondary"
              className="rounded-full px-4 py-1 text-xs uppercase tracking-[0.35em]"
            >
              Marketplace
            </Badge>
            <h2 className="font-display text-4xl leading-tight">
              Vendor ecosystem at your fingertips
            </h2>
            <p className="max-w-2xl text-lg text-muted-foreground">
              From iconic venues to cinematic creators, EventFlow curates
              high-performing partners with transparent pricing and concierge
              support.
            </p>
          </div>
        </div>
        <div className="grid gap-4 md:gap-6 md:grid-cols-3">
          {MARKETPLACE_FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-[1.75rem] border border-border/60 bg-background/90 p-6 shadow-sm sm:rounded-[2.5rem] sm:p-8"
            >
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-muted-foreground">
                {feature.label}
              </p>
              <p className="mt-4 font-display text-4xl">{feature.stat}</p>
              <p className="mt-4 text-base text-muted-foreground">
                {feature.title}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="reviews" className="container space-y-8 sm:space-y-10">
        <div className="space-y-3">
          <Badge
            variant="outline"
            className="rounded-full px-4 py-1 text-xs uppercase tracking-[0.35em]"
          >
            Reviews
          </Badge>
          <h2 className="font-display text-4xl leading-tight">
            Loved by hosts and vendors alike
          </h2>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Real stories from EventFlow clients, creatives, and venue partners.
            Transparency, timeliness, and performance drive every celebration.
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <div
              key={testimonial.name}
              className="rounded-[1.75rem] border border-border/60 bg-background/90 p-6 shadow-sm sm:rounded-[2.5rem] sm:p-8"
            >
              <div className="flex items-center gap-2 text-primary">
                {[...Array(5)].map((_, index) => (
                  <Star key={index} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 text-base text-muted-foreground">
                “{testimonial.quote}”
              </p>
              <div className="mt-6">
                <p className="font-semibold">{testimonial.name}</p>
                <p className="text-sm text-muted-foreground">
                  {testimonial.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" className="container space-y-10 sm:space-y-12">
        <div className="space-y-3 text-center">
          <Badge
            variant="secondary"
            className="rounded-full px-4 py-1 text-xs uppercase tracking-[0.35em]"
          >
            Pricing
          </Badge>
          <h2 className="font-display text-4xl leading-tight">
            Choose the support level that fits your vision
          </h2>
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground">
            Start free, then unlock concierge planners, advanced analytics, and
            onsite teams as your event evolves.
          </p>
        </div>
        <div className="grid gap-4 md:gap-6 md:grid-cols-3">
          {PRICING.map((plan) => (
            <div
              key={plan.tier}
              className={cn(
                "rounded-[1.75rem] border border-border/60 bg-background/90 p-6 text-left shadow-sm sm:rounded-[2.5rem] sm:p-8",
                plan.highlighted && "border-primary shadow-xl",
              )}
            >
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-muted-foreground">
                {plan.tier}
              </p>
              <p className="mt-4 font-display text-4xl">{plan.price}</p>
              <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
                {plan.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
              <Button
                variant={plan.highlighted ? "default" : "outline"}
                className="mt-6 w-full rounded-full"
                onClick={() => navigate("/checkout")}
              >
                {plan.highlighted ? "Start Signature" : "Talk to concierge"}
              </Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
