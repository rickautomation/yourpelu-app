import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Lexend_Deca } from "next/font/google";
import "./globals.css";
import { ServiceWorkerRegister } from "./components/ServiceWorkerRegister";
import { NetworkStatusBanner } from "./components/NetworkStatusBanner";
import { PostHogProvider } from "./components/PostHogProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Configuración global de Lexend Deca
const lexendDeca = Lexend_Deca({
  subsets: ["latin"],
  variable: "--font-lexend-deca",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#15153a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "YourPelu",
  description: "Gestión de peluquerías, barberías y turnos desde tu dispositivo.",
  applicationName: "YourPelu",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "YourPelu",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="min-h-screen overflow-x-hidden bg-darkBrandBlue">
      <body
        className={`${lexendDeca.className} ${geistSans.variable} ${geistMono.variable} antialiased min-h-screen w-full overflow-x-hidden bg-darkBrandBlue text-white`}
      >
        <PostHogProvider>
          <main className="relative z-20">
            <NetworkStatusBanner />
            {children}
            <ServiceWorkerRegister />
          </main>
        </PostHogProvider>
      </body>
    </html>
  );
}
