import { useState } from "react";
import { Calendar, CheckCircle2, ShoppingBag, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/contexts/cart-context";
import { cn, formatCurrency } from "@/lib/utils";

const FLOW_ORDER = [
  "Venue & Spaces",
  "Catering & Menu",
  "Photo & Video",
  "Music & Entertainment",
  "Extras & Experiences",
];

export const CartPanel = () => {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { state, total, count, removeItem, updateItem, clear } = useCart();

  const grouped = FLOW_ORDER.map((step) => ({
    step,
    items: state.items.filter((item) => item.step === step),
  })).filter((entry) => entry.items.length > 0);

  const empty = grouped.length === 0;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="secondary"
          className="relative rounded-full px-5 py-2 font-semibold shadow-sm"
        >
          <ShoppingBag className="mr-2 h-4 w-4" />
          My Cart
          <span className="ml-3 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
            {count}
          </span>
        </Button>
      </SheetTrigger>
      <SheetContent className="flex w-full flex-col gap-6 sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="text-2xl font-display">
            Your Event Plan
          </SheetTitle>
          <SheetDescription className="text-muted-foreground">
            Confirm your selections before securing availability. Dates are held
            for 24 hours once you checkout.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea className="h-[50vh] pr-3">
          <div className="space-y-6">
            {empty && (
              <div className="rounded-2xl border border-dashed border-muted px-6 py-10 text-center">
                <ShoppingBag className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
                <p className="text-lg font-semibold">
                  Your planning cart is empty
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Start adding venues, culinary partners, and entertainment to
                  lock in your date.
                </p>
              </div>
            )}
            {grouped.map(({ step, items }) => (
              <div key={step} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                      {step}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {items.length} selection{items.length > 1 ? "s" : ""}
                    </p>
                  </div>
                  <Badge variant="outline" className="rounded-full">
                    Step {FLOW_ORDER.indexOf(step) + 1}
                  </Badge>
                </div>
                <div className="space-y-4">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-3xl border border-border bg-card/60 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <p className="text-base font-semibold text-foreground">
                            {item.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {item.vendorName} · {item.category}
                          </p>
                          {item.coverage && (
                            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Calendar className="h-4 w-4" /> {item.coverage}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold">
                            {formatCurrency(
                              item.price * item.quantity,
                              state.currency,
                            )}
                          </p>
                          <div className="mt-2 flex items-center justify-end gap-2">
                            <button
                              className="grid h-8 w-8 place-items-center rounded-full border text-sm"
                              onClick={() =>
                                updateItem(item.id, {
                                  quantity: item.quantity - 1,
                                })
                              }
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>
                            <span className="min-w-[1.5rem] text-center text-sm font-medium">
                              {item.quantity}
                            </span>
                            <button
                              className="grid h-8 w-8 place-items-center rounded-full border text-sm"
                              onClick={() =>
                                updateItem(item.id, {
                                  quantity: item.quantity + 1,
                                })
                              }
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                      <button
                        className="mt-4 flex items-center gap-2 text-sm font-medium text-destructive hover:text-destructive/80"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" /> Remove
                      </button>
                    </div>
                  ))}
                </div>
                <Separator />
              </div>
            ))}
          </div>
        </ScrollArea>
        <div className="rounded-3xl bg-muted/60 p-5">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>Total selections</span>
            <span>{count}</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-lg font-semibold">
            <span>Total investment</span>
            <span>{formatCurrency(total, state.currency)}</span>
          </div>
          <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-primary" /> Vendors hold dates
            for 24 hours after checkout
          </p>
        </div>
        <SheetFooter className="flex flex-col gap-3">
          <Button
            className="w-full rounded-full"
            size="lg"
            disabled={empty}
            onClick={() => {
              if (empty) return;
              setOpen(false);
              navigate("/checkout");
            }}
          >
            Proceed to checkout
          </Button>
          <Button
            variant="ghost"
            className={cn("w-full rounded-full", { "opacity-60": empty })}
            onClick={() => clear()}
            disabled={empty}
          >
            Clear cart
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};
