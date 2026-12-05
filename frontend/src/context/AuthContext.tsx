import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import type { ReactNode } from "react";

import {
  useQueryClient
} from "@tanstack/react-query";

import api, {
  setAccessToken
} from "../api/client";

import type {
  User,
  AuthResponse
} from "../types";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  baseCurrency: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;

  login: (
    email: string,
    password: string
  ) => Promise<void>;

  register: (
    data: RegisterInput
  ) => Promise<void>;

  logout: () => void;
}

const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );

export function AuthProvider({
  children
}: {
  children: ReactNode;
}) {
  const [user, setUser] =
    useState<User | null>(null);

  const queryClient = useQueryClient();

  function logout() {
    setAccessToken(null);
    setUser(null);
    queryClient.clear();
  }

  useEffect(() => {
    function handleExpiredSession() {
      setAccessToken(null);
      setUser(null);
      queryClient.clear();
    }

    window.addEventListener(
      "auth:expired",
      handleExpiredSession
    );

    return () => {
      window.removeEventListener(
        "auth:expired",
        handleExpiredSession
      );
    };
  }, [queryClient]);

  async function login(
    email: string,
    password: string
  ) {
    const response =
      await api.post<AuthResponse>(
        "/auth/login",
        { email, password }
      );

    queryClient.clear();

    setAccessToken(response.data.token);
    setUser(response.data.user);
  }

  async function register(
    data: RegisterInput
  ) {
    const response =
      await api.post<AuthResponse>(
        "/auth/register",
        data
      );

    queryClient.clear();

    setAccessToken(response.data.token);
    setUser(response.data.user);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider"
    );
  }

  return context;
}