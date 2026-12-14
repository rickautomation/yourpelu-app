"use client";

import { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { PwaInstallPrompt } from "../components/PwaInstallPrompt";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col bg-darkBrandBlue">
      <header className="pt-[calc(2.5rem+env(safe-area-inset-top))]">
        <Link href="/">
          <Image
            src="/yourpelu-logo.png"
            alt="Yourpelu Logo"
            width={150}
            height={150}
            className="mx-auto h-24 w-auto"
          />
        </Link>
      </header>
      <main className="flex-1 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {children}
      </main>
      <PwaInstallPrompt />
    </div>
  );
}
