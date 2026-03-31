import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { ReduxProvider } from "@/store/providers";
import SessionProviderWrapper from "@/components/auth/SessionProviderWrapper";

const inter = Inter({ 
  subsets: ["latin"],
  variable: '--font-inter',
});

const playfair = Playfair_Display({ 
  subsets: ["latin"],
  variable: '--font-playfair',
});

export const metadata: Metadata = {
  title: "PharmaNova - Premium Pharmacy Platform",
  description: "Secure and scalable pharmacy ecommerce and management system.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className={`${inter.variable} ${playfair.variable} font-sans antialiased selection:bg-medical-blue/10 selection:text-medical-blue`}>
        <SessionProviderWrapper>
          <ReduxProvider>
            {children}
          </ReduxProvider>
        </SessionProviderWrapper>
      </body>
    </html>
  );
}
