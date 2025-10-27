import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type UserRole = "client" | "vendor" | "admin";

export type AuthProfile = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  companyName?: string;
};

type StoredUser = AuthProfile & {
  passwordHash: string;
};

type ResetToken = {
  token: string;
  userId: string;
  expiresAt: number;
};

export type AuthContextValue = {
  user: AuthProfile | null;
  status: "idle" | "loading";
  signup: (options: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    phone?: string;
    companyName?: string;
  }) => Promise<AuthProfile>;
  login: (options: { email: string; password: string }) => Promise<AuthProfile>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<{ token: string }>;
  resetPassword: (options: {
    token: string;
    password: string;
  }) => Promise<void>;
  changeEmail: (options: { newEmail: string }) => Promise<AuthProfile>;
  changePassword: (options: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<void>;
  updateProfile: (
    profile: Partial<Omit<AuthProfile, "id" | "email">>,
  ) => Promise<AuthProfile>;
};

const USERS_KEY = "eventflow_users";
const SESSION_KEY = "eventflow_session";
const RESET_KEY = "eventflow_password_resets";

const AUTH_CONTEXT = createContext<AuthContextValue | null>(null);

const loadUsers = (): StoredUser[] => {
  try {
    const stored = localStorage.getItem(USERS_KEY);
    if (!stored) {
      return [];
    }
    const parsed = JSON.parse(stored) as StoredUser[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Failed to parse users", error);
    return [];
  }
};

const saveUsers = (users: StoredUser[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const loadResets = (): ResetToken[] => {
  try {
    const stored = localStorage.getItem(RESET_KEY);
    if (!stored) {
      return [];
    }
    const parsed = JSON.parse(stored) as ResetToken[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Failed to parse reset tokens", error);
    return [];
  }
};

const saveResets = (tokens: ResetToken[]) => {
  localStorage.setItem(RESET_KEY, JSON.stringify(tokens));
};

const hashCredentials = async (value: string) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(digest));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
};

const toProfile = (user: StoredUser): AuthProfile => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  phone: user.phone,
  companyName: user.companyName,
});

type AuthProviderProps = {
  children: ReactNode;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthProfile | null>(null);
  const [status, setStatus] = useState<"idle" | "loading">("idle");

  useEffect(() => {
    try {
      const storedSession = localStorage.getItem(SESSION_KEY);
      if (!storedSession) {
        return;
      }
      const { userId } = JSON.parse(storedSession) as { userId: string };
      const users = loadUsers();
      const existing = users.find((entry) => entry.id === userId);
      if (existing) {
        setUser(toProfile(existing));
      }
    } catch (error) {
      console.error("Failed to restore session", error);
    }
  }, []);

  const persistSession = useCallback((profile: AuthProfile | null) => {
    if (!profile) {
      localStorage.removeItem(SESSION_KEY);
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify({ userId: profile.id }));
    }
  }, []);

  const signup: AuthContextValue["signup"] = useCallback(
    async (options) => {
      setStatus("loading");
      try {
        const users = loadUsers();
        const exists = users.some(
          (entry) => entry.email.toLowerCase() === options.email.toLowerCase(),
        );
        if (exists) {
          throw new Error("An account with this email already exists.");
        }

        const passwordHash = await hashCredentials(options.password);
        const newUser: StoredUser = {
          id: crypto.randomUUID(),
          email: options.email.trim().toLowerCase(),
          name: options.name.trim(),
          role: options.role,
          phone: options.phone,
          companyName: options.companyName,
          passwordHash,
        };

        const updatedUsers = [...users, newUser];
        saveUsers(updatedUsers);

        const profile = toProfile(newUser);
        persistSession(profile);
        setUser(profile);
        return profile;
      } finally {
        setStatus("idle");
      }
    },
    [persistSession],
  );

  const login: AuthContextValue["login"] = useCallback(
    async ({ email, password }) => {
      setStatus("loading");
      try {
        const users = loadUsers();
        const normalizedEmail = email.trim().toLowerCase();
        const existing = users.find((entry) => entry.email === normalizedEmail);
        if (!existing) {
          throw new Error("We couldn't find an account with that email.");
        }

        const passwordHash = await hashCredentials(password);
        if (existing.passwordHash !== passwordHash) {
          throw new Error("Incorrect password.");
        }

        const profile = toProfile(existing);
        persistSession(profile);
        setUser(profile);
        return profile;
      } finally {
        setStatus("idle");
      }
    },
    [persistSession],
  );

  const logout: AuthContextValue["logout"] = useCallback(async () => {
    persistSession(null);
    setUser(null);
  }, [persistSession]);

  const forgotPassword: AuthContextValue["forgotPassword"] = useCallback(
    async (email) => {
      const users = loadUsers();
      const normalizedEmail = email.trim().toLowerCase();
      const existing = users.find((entry) => entry.email === normalizedEmail);
      if (!existing) {
        throw new Error("No account is linked to that email address.");
      }

      const tokens = loadResets().filter(
        (entry) => entry.expiresAt > Date.now(),
      );
      const token = crypto.randomUUID();
      tokens.push({
        token,
        userId: existing.id,
        expiresAt: Date.now() + 1000 * 60 * 60 * 24, // 24 hours
      });
      saveResets(tokens);

      return { token };
    },
  );

  const resetPassword: AuthContextValue["resetPassword"] = useCallback(
    async ({ token, password }) => {
      const tokens = loadResets();
      const activeToken = tokens.find((entry) => entry.token === token);
      if (!activeToken || activeToken.expiresAt < Date.now()) {
        throw new Error("This reset link has expired or is invalid.");
      }

      const users = loadUsers();
      const index = users.findIndex((entry) => entry.id === activeToken.userId);
      if (index === -1) {
        throw new Error("Account not found.");
      }

      users[index] = {
        ...users[index],
        passwordHash: await hashCredentials(password),
      };
      saveUsers(users);

      const updatedTokens = tokens.filter((entry) => entry.token !== token);
      saveResets(updatedTokens);
    },
  );

  const changeEmail: AuthContextValue["changeEmail"] = useCallback(
    async ({ newEmail }) => {
      if (!user) {
        throw new Error("You need to be logged in to update your email.");
      }

      const trimmed = newEmail.trim().toLowerCase();
      const users = loadUsers();
      if (
        users.some((entry) => entry.email === trimmed && entry.id !== user.id)
      ) {
        throw new Error("Another account already uses that email.");
      }

      const updatedUsers = users.map((entry) =>
        entry.id === user.id
          ? {
              ...entry,
              email: trimmed,
            }
          : entry,
      );
      saveUsers(updatedUsers);
      const updatedProfile = { ...user, email: trimmed };
      setUser(updatedProfile);
      persistSession(updatedProfile);
      return updatedProfile;
    },
    [persistSession, user],
  );

  const changePassword: AuthContextValue["changePassword"] = useCallback(
    async ({ currentPassword, newPassword }) => {
      if (!user) {
        throw new Error("You need to be logged in to change your password.");
      }

      const users = loadUsers();
      const existing = users.find((entry) => entry.id === user.id);
      if (!existing) {
        throw new Error("Account not found.");
      }

      const currentHash = await hashCredentials(currentPassword);
      if (existing.passwordHash !== currentHash) {
        throw new Error("Current password is incorrect.");
      }

      const newHash = await hashCredentials(newPassword);
      const nextUsers = users.map((entry) =>
        entry.id === user.id ? { ...entry, passwordHash: newHash } : entry,
      );
      saveUsers(nextUsers);
    },
    [user],
  );

  const updateProfile: AuthContextValue["updateProfile"] = useCallback(
    async (profile) => {
      if (!user) {
        throw new Error("You need to be logged in to update your profile.");
      }

      const users = loadUsers();
      const existing = users.find((entry) => entry.id === user.id);
      if (!existing) {
        throw new Error("Account not found.");
      }

      const updatedUser: StoredUser = {
        ...existing,
        name: profile.name?.trim() ?? existing.name,
        phone: profile.phone ?? existing.phone,
        companyName: profile.companyName ?? existing.companyName,
      };

      const nextUsers = users.map((entry) =>
        entry.id === user.id ? updatedUser : entry,
      );
      saveUsers(nextUsers);

      const formatted = toProfile(updatedUser);
      setUser(formatted);
      persistSession(formatted);
      return formatted;
    },
    [persistSession, user],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      signup,
      login,
      logout,
      forgotPassword,
      resetPassword,
      changeEmail,
      changePassword,
      updateProfile,
    }),
    [
      user,
      status,
      signup,
      login,
      logout,
      forgotPassword,
      resetPassword,
      changeEmail,
      changePassword,
      updateProfile,
    ],
  );

  return (
    <AUTH_CONTEXT.Provider value={value}>{children}</AUTH_CONTEXT.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AUTH_CONTEXT);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
