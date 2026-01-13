// app/layout.tsx

// globals.css includes @tailwind directives
// adjust the path if necessary
import "./globals.css";
import { Providers } from "@/components/Providers";
import FacebookStyleNav from "../components/navbar/FacebookStyleNav";
import AuthenticatedLayout from "@/components/AuthenticatedLayout";
import CallNotificationListener from "@/components/CallNotificationListener";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "African Uniform Dating - Connect with African Military Personnel",
  description: "The premier dating platform for African military personnel. Find meaningful connections, build lasting relationships, and connect with verified service members across Africa.",
  keywords: "African military dating, uniform dating, military personnel, African singles, military relationships",
  viewport: "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <FacebookStyleNav />
          <AuthenticatedLayout>
            <CallNotificationListener />
            {children}
          </AuthenticatedLayout>
        </Providers>
      </body>
    </html>
  );
}
