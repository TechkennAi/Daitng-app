// app/layout.tsx

// globals.css includes @tailwind directives
// adjust the path if necessary
import "./globals.css";
import { Providers } from "@/components/Providers";
import TopNav from "../components/navbar/TopNav";
import AuthenticatedLayout from "@/components/AuthenticatedLayout";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "African Uniform Dating - Connect with African Military Personnel",
  description: "The premier dating platform for African military personnel. Find meaningful connections, build lasting relationships, and connect with verified service members across Africa.",
  keywords: "African military dating, uniform dating, military personnel, African singles, military relationships",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="overflow-x-hidden">
        <Providers>
          <TopNav />
          <AuthenticatedLayout>
            {children}
          </AuthenticatedLayout>
        </Providers>
      </body>
    </html>
  );
}
