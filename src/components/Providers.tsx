// app/providers.tsx
"use client";

import { HeroUIProvider } from "@heroui/react";
import { Toaster } from "react-hot-toast";
import { SessionProvider } from "next-auth/react";
import { ProfileProvider } from "@/contexts/ProfileContext";
import { ToastProvider } from "@/contexts/ToastContext";
import { ThemeProvider } from "@/contexts/ThemeContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider>
        <HeroUIProvider>
          <ProfileProvider>
            <ToastProvider>
              {/* Global toast container so feedback is visible across pages */}
              <Toaster position="top-right" />
              {children}
            </ToastProvider>
          </ProfileProvider>
        </HeroUIProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
