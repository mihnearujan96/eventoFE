import { useEffect } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, MailCheck } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/auth-context";

const profileSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().optional(),
  companyName: z.string().optional(),
});

const emailSchema = z.object({
  newEmail: z.string().email("Enter a valid email"),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(8, "Enter your current password"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters"),
    confirmPassword: z.string().min(8, "Confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

type ProfileDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export const ProfileSettingsDialog = ({
  open,
  onOpenChange,
}: ProfileDialogProps) => {
  const { toast } = useToast();
  const auth = useAuth();

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: auth.user?.name ?? "",
      phone: auth.user?.phone ?? "",
      companyName: auth.user?.companyName ?? "",
    },
  });

  const emailForm = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: { newEmail: auth.user?.email ?? "" },
  });

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (open) {
      profileForm.reset({
        name: auth.user?.name ?? "",
        phone: auth.user?.phone ?? "",
        companyName: auth.user?.companyName ?? "",
      });
      emailForm.reset({ newEmail: auth.user?.email ?? "" });
      passwordForm.reset();
    }
  }, [auth.user, emailForm, open, passwordForm, profileForm]);

  const handleProfile = profileForm.handleSubmit(async (values) => {
    try {
      const updated = await auth.updateProfile(values);
      toast({
        title: "Profile updated",
        description: `Great news, ${updated.name}. Your changes are saved.`,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to update profile.";
      profileForm.setError("name", { message });
    }
  });

  const handleEmail = emailForm.handleSubmit(async (values) => {
    try {
      const updated = await auth.changeEmail(values);
      toast({
        title: "Email updated",
        description: `We will send confirmations to ${updated.email}.`,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to update email.";
      emailForm.setError("newEmail", { message });
    }
  });

  const handlePassword = passwordForm.handleSubmit(async (values) => {
    try {
      await auth.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast({
        title: "Password changed",
        description: "Your credentials have been secured.",
      });
      passwordForm.reset();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to change password.";
      passwordForm.setError("currentPassword", { message });
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl rounded-[2rem] p-0">
        <div className="grid gap-0 md:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-6 p-8 md:p-10">
            <DialogHeader className="space-y-2">
              <DialogTitle className="font-display text-3xl">
                Profile settings
              </DialogTitle>
              <DialogDescription className="text-base text-muted-foreground">
                Keep your EventFlow account details current for seamless
                confirmations.
              </DialogDescription>
            </DialogHeader>
            <section className="space-y-5">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                  Contact
                </h3>
              </div>
              <Form {...profileForm}>
                <form onSubmit={handleProfile} className="space-y-4">
                  <FormField
                    control={profileForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full name</FormLabel>
                        <FormControl>
                          <Input placeholder="Jordan Wells" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      control={profileForm.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone</FormLabel>
                          <FormControl>
                            <Input placeholder="+1 (555) 000-0000" {...field} />
                          </FormControl>
                          <FormDescription>
                            Used for urgent confirmations.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={profileForm.control}
                      name="companyName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Company or venue</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="EventFlow Collective"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="rounded-full"
                    disabled={profileForm.formState.isSubmitting}
                  >
                    {profileForm.formState.isSubmitting
                      ? "Saving..."
                      : "Save contact"}
                  </Button>
                </form>
              </Form>
            </section>
            <Separator />
            <section className="space-y-5">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                  <MailCheck className="h-4 w-4" /> Email
                </h3>
              </div>
              <Form {...emailForm}>
                <form onSubmit={handleEmail} className="space-y-4">
                  <FormField
                    control={emailForm.control}
                    name="newEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>New email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="you@eventflow.com"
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
                    className="rounded-full"
                    disabled={emailForm.formState.isSubmitting}
                  >
                    {emailForm.formState.isSubmitting
                      ? "Updating..."
                      : "Update email"}
                  </Button>
                </form>
              </Form>
            </section>
            <Separator />
            <section className="space-y-5">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                  <KeyRound className="h-4 w-4" /> Security
                </h3>
              </div>
              <Form {...passwordForm}>
                <form onSubmit={handlePassword} className="space-y-4">
                  <FormField
                    control={passwordForm.control}
                    name="currentPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Current password</FormLabel>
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
                  <div className="grid gap-4 sm:grid-cols-2">
                    <FormField
                      control={passwordForm.control}
                      name="newPassword"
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
                      control={passwordForm.control}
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
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="rounded-full"
                    disabled={passwordForm.formState.isSubmitting}
                  >
                    {passwordForm.formState.isSubmitting
                      ? "Saving..."
                      : "Change password"}
                  </Button>
                </form>
              </Form>
            </section>
          </div>
          <aside className="hidden flex-col justify-between rounded-[2rem] bg-gradient-to-br from-secondary/90 to-secondary p-8 text-secondary-foreground md:flex">
            <div className="space-y-4">
              <h3 className="font-display text-3xl leading-tight">
                Stay in control.
              </h3>
              <p className="text-sm text-secondary-foreground/80">
                Manage notifications, bookings, and billing preferences from one
                secure place.
              </p>
            </div>
            <div className="space-y-4 text-sm">
              <p className="font-semibold uppercase tracking-[0.3em] opacity-80">
                Encryption
              </p>
              <p className="font-semibold">
                We protect every update with enterprise-grade encryption across
                devices.
              </p>
            </div>
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  );
};
