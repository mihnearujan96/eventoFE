import { useMemo, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Menu, Settings, UserCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CartPanel } from "@/components/layout/cart-panel";
import { AuthDialog } from "@/components/auth/auth-dialog";
import { ProfileSettingsDialog } from "@/components/auth/profile-dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "How it works", to: "/#workflow" },
  { label: "Marketplace", to: "/#marketplace" },
  { label: "Reviews", to: "/#reviews" },
  { label: "Portals", to: "/#portals" },
];

export const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const initials = useMemo(() => {
    if (!user?.name) return "EF";
    const [first, second] = user.name.split(" ");
    return [first?.[0], second?.[0]].filter(Boolean).join("").toUpperCase();
  }, [user?.name]);

  const portalPath = useMemo(() => {
    if (!user) return "/client";
    switch (user.role) {
      case "client":
        return "/client";
      case "vendor":
        return "/vendor";
      case "admin":
        return "/admin";
      default:
        return "/client";
    }
  }, [user]);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      <div className="container flex items-center justify-between gap-3 py-3 sm:py-4">
        <div className="flex flex-1 items-center gap-3">
          <Link to="/" className="group flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-lg shadow-primary/20 transition group-hover:scale-105 sm:h-12 sm:w-12">
              <span className="font-display text-lg sm:text-xl">EF</span>
            </div>
            <div className="space-y-0.5">
              <p className="font-display text-xl sm:text-2xl">EventFlow</p>
              <p className="text-[0.55rem] font-medium uppercase tracking-[0.45em] text-muted-foreground sm:text-xs">
                Book with confidence
              </p>
            </div>
          </Link>
        </div>
        <nav className="hidden items-center gap-6 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "text-sm font-semibold text-muted-foreground transition hover:text-foreground",
                  isActive && "text-foreground",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 rounded-full"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="flex w-full flex-col gap-6 sm:max-w-xs"
              >
                <SheetHeader className="text-left">
                  <SheetTitle className="font-display text-2xl">
                    EventFlow
                  </SheetTitle>
                  <SheetDescription>
                    Navigate between planning sections, portals, and your
                    account.
                  </SheetDescription>
                </SheetHeader>
                <div className="space-y-4">
                  <div className="flex flex-col gap-2">
                    {navItems.map((item) => (
                      <NavLink
                        key={item.label}
                        to={item.to}
                        className={({ isActive }) =>
                          cn(
                            "rounded-xl px-4 py-3 text-base font-semibold",
                            isActive
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted/60 text-foreground",
                          )
                        }
                      >
                        {item.label}
                      </NavLink>
                    ))}
                  </div>
                  <Separator />
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p className="font-semibold uppercase tracking-[0.3em]">
                      Portals
                    </p>
                    <div className="flex flex-col gap-2">
                      {["/client", "/vendor", "/admin"].map((path) => (
                        <NavLink
                          key={path}
                          to={path}
                          className={({ isActive }) =>
                            cn(
                              "rounded-xl px-4 py-3 font-semibold",
                              isActive
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted/60 text-foreground",
                            )
                          }
                        >
                          {path === "/client"
                            ? "Client portal"
                            : path === "/vendor"
                              ? "Vendor portal"
                              : "Admin suite"}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                </div>
                <SheetFooter className="mt-auto flex flex-col gap-3">
                  <CartPanel />
                  {user ? (
                    <Button
                      className="w-full rounded-full"
                      onClick={() => navigate(portalPath)}
                    >
                      Go to my portal
                    </Button>
                  ) : (
                    <Button
                      className="w-full rounded-full"
                      onClick={() => setAuthOpen(true)}
                    >
                      Sign in / Create account
                    </Button>
                  )}
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </div>
          <div className="hidden items-center gap-3 lg:flex">
            <CartPanel />
          </div>
          {user ? (
            <>
              <Button
                variant="outline"
                className="hidden rounded-full px-4 py-2 font-semibold md:flex"
                onClick={() => navigate(portalPath)}
              >
                My{" "}
                {user.role === "client"
                  ? "Event"
                  : user.role === "vendor"
                    ? "Business"
                    : "Command"}
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2 rounded-full px-2"
                  >
                    <Avatar className="h-10 w-10 border border-border/60">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {initials || "EF"}
                      </AvatarFallback>
                    </Avatar>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-60 rounded-2xl p-2"
                >
                  <DropdownMenuLabel className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                    Account
                  </DropdownMenuLabel>
                  <div className="px-3 py-2">
                    <p className="text-sm font-semibold">{user.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="flex items-center gap-2 rounded-xl"
                    onClick={() => setProfileOpen(true)}
                  >
                    <Settings className="h-4 w-4" /> Profile settings
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="flex items-center gap-2 rounded-xl"
                    onClick={() => navigate(portalPath)}
                  >
                    <UserCircle2 className="h-4 w-4" /> Go to portal
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="flex items-center gap-2 rounded-xl text-destructive focus:text-destructive"
                    onClick={() => logout()}
                  >
                    <LogOut className="h-4 w-4" /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                className="hidden rounded-full px-6 py-2 font-semibold sm:flex"
                onClick={() => setAuthOpen(true)}
              >
                Sign in
              </Button>
              <Button
                variant="outline"
                className="flex rounded-full px-4 py-2 font-semibold sm:hidden"
                onClick={() => setAuthOpen(true)}
              >
                Account
              </Button>
            </div>
          )}
        </div>
      </div>
      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
      <ProfileSettingsDialog open={profileOpen} onOpenChange={setProfileOpen} />
    </header>
  );
};
