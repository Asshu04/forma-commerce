
import { create } from "zustand";

import { authService } from "@/services/authService";

import {
  setAccessToken,
  setSessionExpiredHandler,
} from "@/services/api";

import type {
  LoginCredentials,
  RegisterCredentials,
  User,
} from "@/types/auth";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitializing: boolean;
  error: string | null;

  initialize: () => Promise<void>;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: RegisterCredentials) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

let initializationPromise: Promise<void> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  isInitializing: true,
  error: null,

  initialize: async () => {
    if (!get().isInitializing) return;

    if (!initializationPromise) {
      initializationPromise = (async () => {
        try {
          const response =
            await authService.restoreSession();

          set({
            user: response.user,
            isAuthenticated: true,
            error: null,
          });
        } catch {
          setAccessToken(null);

          set({
            user: null,
            isAuthenticated: false,
          });
        } finally {
          set({ isInitializing: false });
        }
      })();
    }

    await initializationPromise;
  },

  login: async (credentials) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response =
        await authService.login(credentials);

      set({
        user: response.user,
        isAuthenticated: true,
      });
    } catch (error) {
      setAccessToken(null);

      set({
        user: null,
        isAuthenticated: false,
        error:
          error instanceof Error
            ? error.message
            : "Login failed.",
      });

      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (credentials) => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      const response =
        await authService.register(credentials);

      set({
        user: response.user,
        isAuthenticated: true,
      });
    } catch (error) {
      setAccessToken(null);

      set({
        user: null,
        isAuthenticated: false,
        error:
          error instanceof Error
            ? error.message
            : "Registration failed.",
      });

      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    set({
      isLoading: true,
      error: null,
    });

    try {
      await authService.logout();

      setAccessToken(null);

      set({
        user: null,
        isAuthenticated: false,
        error: null,
      });
    } catch (error) {
      set({
        error: "Unable to sign out. Please try again.",
      });

      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));

setSessionExpiredHandler(() => {
  useAuthStore.setState({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: "Your session has expired. Please sign in again.",
  });
});
