import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail, ShieldCheck } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

const signupSchema = z
  .object({
    name: z.string().min(2, "Please enter your full name"),
    email: z.string().email("Enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm your password"),
    role: z.enum(["client", "vendor"], {
      required_error: "Select a role",
    }),
    phone: z.string().optional(),
    companyName: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const forgotSchema = z.object({
  email: z.string().email("Enter a valid email"),
});

const resetSchema = z
  .object({
    token: z.string().min(6, "Enter your reset token"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type AuthDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialView?: "login" | "signup";
};

type ViewState = "login" | "signup" | "forgot" | "reset" | "forgot-success";

const roleCopy: Record<string, { title: string; description: string }> = {
  client: {
    title: "Client",
    description:
      "Plan unforgettable events with vetted experts and precision budgeting.",
  },
  vendor: {
    title: "Vendor",
    description:
      "Showcase packages, sync availability, and secure premium bookings.",
  },
};

export const AuthDialog = ({
  open,
  onOpenChange,
  initialView = "login",
}: AuthDialogProps) => {
  const { toast } = useToast();
  const auth = useAuth();
  const [view, setView] = useState<ViewState>(initialView);
  const [generatedToken, setGeneratedToken] = useState<string | null>(null);

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const signupForm = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "client",
      phone: "",
      companyName: "",
    },
  });

  const forgotForm = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  const resetForm = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { token: "", password: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (open) {
      setView(initialView);
    } else {
      loginForm.reset();
      signupForm.reset({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "client",
        phone: "",
        companyName: "",
      });
      forgotForm.reset();
      resetForm.reset();
      setGeneratedToken(null);
      setView(initialView);
    }
  }, [forgotForm, initialView, loginForm, open, resetForm, signupForm]);

  const handleLogin = loginForm.handleSubmit(async (values) => {
    try {
      await auth.login(values);
      toast({
        title: "Welcome back",
        description: "Your EventFlow dashboard is ready.",
      });
      onOpenChange(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to sign in.";
      loginForm.setError("email", { message });
    }
  });

  const handleSignup = signupForm.handleSubmit(async (values) => {
    try {
      const profile = await auth.signup({
        name: values.name,
        email: values.email,
        password: values.password,
        role: values.role,
        phone: values.phone,
        companyName: values.role === "vendor" ? values.companyName : undefined,
      });
      toast({
        title: "Account created",
        description: `Welcome to EventFlow, ${profile.name}.`,
      });
      onOpenChange(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to create account.";
      signupForm.setError("email", { message });
    }
  });

  const handleForgot = forgotForm.handleSubmit(async (values) => {
    try {
      const { token } = await auth.forgotPassword(values.email);
      setGeneratedToken(token);
      setView("forgot-success");
      toast({
        title: "Reset link created",
        description: "We also sent instructions to your inbox.",
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to generate reset link.";
      forgotForm.setError("email", { message });
    }
  });

  const handleReset = resetForm.handleSubmit(async (values) => {
    try {
      await auth.resetPassword({
        token: values.token,
        password: values.password,
      });
      toast({
        title: "Password updated",
        description: "You can now sign in with your new password.",
      });
      setView("login");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to reset password.";
      resetForm.setError("token", { message });
    }
  });

  const isSubmitting = useMemo(() => {
    switch (view) {
      case "login":
        return loginForm.formState.isSubmitting;
      case "signup":
        return signupForm.formState.isSubmitting;
      case "forgot":
        return forgotForm.formState.isSubmitting;
      case "reset":
        return resetForm.formState.isSubmitting;
      default:
        return false;
    }
  }, [
    forgotForm.formState.isSubmitting,
    loginForm.formState.isSubmitting,
    resetForm.formState.isSubmitting,
    signupForm.formState.isSubmitting,
    view,
  ]);

  const renderContent = () => {
    switch (view) {
      case "login":
        return (
          <Tabs
            value="login"
            className="mt-8"
            onValueChange={(val) => setView(val as ViewState)}
          >
            <TabsList className="grid w-full grid-cols-2 rounded-full bg-muted p-2">
              <TabsTrigger
                value="login"
                className="rounded-full text-sm font-semibold"
              >
                Sign in
              </TabsTrigger>
              <TabsTrigger
                value="signup"
                className="rounded-full text-sm font-semibold"
              >
                Create account
              </TabsTrigger>
            </TabsList>
            <TabsContent value="login" className="mt-8 space-y-8">
              <Form {...loginForm}>
                <form onSubmit={handleLogin} className="space-y-5">
                  <FormField
                    control={loginForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="you@company.com"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={loginForm.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Password</FormLabel>
                        <FormControl>
                          <Input
                            type="password"
                            placeholder="••••••••"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex items-center justify-between text-sm">
                    <button
                      type="button"
                      className="font-semibold text-primary hover:text-primary/80"
                      onClick={() => setView("forgot")}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full rounded-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      "Sign in"
                    )}
                  </Button>
                </form>
              </Form>
              <div className="rounded-3xl bg-muted/70 p-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  Two-factor authentication and secure vendor messaging protect
                  your plans.
                </div>
              </div>
            </TabsContent>
          </Tabs>
        );
      case "signup":
        return (
          <Tabs
            value="signup"
            className="mt-8"
            onValueChange={(val) => setView(val as ViewState)}
          >
            <TabsList className="grid w-full grid-cols-2 rounded-full bg-muted p-2">
              <TabsTrigger
                value="login"
                className="rounded-full text-sm font-semibold"
              >
                Sign in
              </TabsTrigger>
              <TabsTrigger
                value="signup"
                className="rounded-full text-sm font-semibold"
              >
                Create account
              </TabsTrigger>
            </TabsList>
            <TabsContent value="signup" className="mt-8 space-y-8">
              <Form {...signupForm}>
                <form onSubmit={handleSignup} className="space-y-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      control={signupForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full name</FormLabel>
                          <FormControl>
                            <Input placeholder="Avery Collins" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={signupForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="you@company.com"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      control={signupForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="Minimum 8 characters"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={signupForm.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Confirm password</FormLabel>
                          <FormControl>
                            <Input
                              type="password"
                              placeholder="Repeat password"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={signupForm.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Role</FormLabel>
                        <FormControl>
                          <div className="flex flex-col gap-3">
                            {Object.keys(roleCopy).map((role) => (
                              <button
                                key={role}
                                type="button"
                                onClick={() => field.onChange(role)}
                                className={cn(
                                  "w-full rounded-2xl border p-4 text-left transition hover:border-primary hover:bg-primary/5",
                                  field.value === role
                                    ? "border-primary bg-primary/10"
                                    : "border-border",
                                )}
                              >
                                <p className="text-sm font-semibold">
                                  {roleCopy[role].title}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                  {roleCopy[role].description}
                                </p>
                              </button>
                            ))}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {signupForm.watch("role") === "vendor" && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        control={signupForm.control}
                        name="companyName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Business name</FormLabel>
                            <FormControl>
                              <Input placeholder="Celestia Events" {...field} />
                            </FormControl>
                            <FormDescription>
                              Displayed on your storefront and proposals.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={signupForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact phone</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="+1 (555) 000-0000"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full rounded-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      "Create account"
                    )}
                  </Button>
                </form>
              </Form>
            </TabsContent>
          </Tabs>
        );
      case "forgot":
        return (
          <div className="mt-6 space-y-6">
            <Form {...forgotForm}>
              <form onSubmit={handleForgot} className="space-y-5">
                <FormField
                  control={forgotForm.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="you@company.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  size="lg"
                  className="w-full rounded-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    "Send reset link"
                  )}
                </Button>
              </form>
            </Form>
            <button
              type="button"
              className="text-sm font-semibold text-primary hover:text-primary/80"
              onClick={() => setView("login")}
            >
              Back to sign in
            </button>
          </div>
        );
      case "reset":
        return (
          <div className="mt-6 space-y-6">
            <Form {...resetForm}>
              <form onSubmit={handleReset} className="space-y-5">
                <FormField
                  control={resetForm.control}
                  name="token"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reset token</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Paste the token from email"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={resetForm.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Minimum 8 characters"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={resetForm.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm new password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="Repeat password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  size="lg"
                  className="w-full rounded-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    "Reset password"
                  )}
                </Button>
              </form>
            </Form>
            <button
              type="button"
              className="text-sm font-semibold text-primary hover:text-primary/80"
              onClick={() => setView("login")}
            >
              Back to sign in
            </button>
          </div>
        );
      case "forgot-success":
        return (
          <div className="mt-6 space-y-6 rounded-3xl bg-muted/70 p-8 text-center">
            <Mail className="mx-auto h-10 w-10 text-primary" />
            <div className="space-y-2">
              <p className="text-lg font-semibold">Reset link sent</p>
              <p className="text-sm text-muted-foreground">
                Use the link from your inbox to choose a new password. If you
                need to reset manually, copy the token below.
              </p>
            </div>
            {generatedToken && (
              <div className="rounded-full bg-background px-4 py-2 text-sm font-medium text-primary">
                {generatedToken}
              </div>
            )}
            <div className="flex flex-col gap-3 text-sm">
              <Button
                variant="secondary"
                className="rounded-full"
                onClick={() => setView("reset")}
              >
                Enter token manually
              </Button>
              <Button
                variant="ghost"
                className="rounded-full"
                onClick={() => setView("login")}
              >
                Back to sign in
              </Button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl rounded-[3rem] border-none bg-transparent p-0 text-left shadow-2xl backdrop-blur-sm">
        <div className="relative">
          {/* Subtle gradient backdrop that blends into the modal corners on larger screens */}
          <div className="hidden md:block absolute -inset-6 rounded-[3.25rem] bg-gradient-to-br from-primary/80 to-primary/60 opacity-30 blur-[6px] pointer-events-none" />

          <div className="grid gap-0 rounded-[3rem] md:grid-cols-[1.1fr_0.9fr] bg-background/95 border border-border/60">
            <div className="relative space-y-4 p-10 md:p-12 lg:p-14">
              <DialogHeader className="space-y-3">
                <DialogTitle className="font-display text-3xl tracking-tight">
                  {view === "signup" ? "Create your access" : "Welcome back"}
                </DialogTitle>
                <DialogDescription className="text-base text-muted-foreground">
                  Securely manage every detail of your EventFlow experience in
                  one place.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6">{renderContent()}</div>
            </div>

            <aside className="hidden md:flex flex-col justify-between p-10 lg:p-12 bg-gradient-to-br from-primary/85 to-primary/65 text-primary-foreground">
              <div className="space-y-6">
                <h3 className="font-display text-4xl leading-tight">
                  Plan seamlessly.
                </h3>
                <p className="text-base text-primary-foreground/85">
                  Booking dashboards, vendor analytics, and budget intelligence
                  come standard with every EventFlow account.
                </p>
              </div>
              <div className="space-y-4 text-sm">
                <div>
                  <p className="font-semibold uppercase tracking-[0.25em] opacity-80">
                    Trusted by
                  </p>
                  <p className="mt-2 text-lg font-semibold">
                    1,200+ premium venues
                  </p>
                </div>
                <div>
                  <p className="font-semibold uppercase tracking-[0.25em] opacity-80">
                    Support
                  </p>
                  <p className="mt-2 font-semibold">
                    Concierge planners 7 days a week
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
