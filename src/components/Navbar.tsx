"use client";

import React, { useState } from "react";
import { Trophy, CalendarCheck, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NavbarProps {
  onBookNowClick: () => void;
}

const NAV_LINKS = [
  { label: "Jadwal", href: "#jadwal" },
  { label: "Lapangan", href: "#lapangan" },
  { label: "Kelola Sewa", href: "#kelola-sewa" },
];

export function Navbar({ onBookNowClick }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a
          href="#"
          className="flex items-center gap-3 group focus:outline-none"
        >
          <div className="relative flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-slate-950 shadow-lg shadow-emerald-500/25 transition-transform duration-200 group-hover:scale-105">
            <Trophy className="size-5 stroke-[2.25]" />
            <span className="absolute -right-1 -bottom-1 flex size-3.5 items-center justify-center rounded-full border-2 border-slate-950 bg-emerald-300" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-white">
              Arena<span className="text-emerald-400">Minsok</span>
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-widest text-slate-400 sm:block">
              Night Mini Soccer
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Navigasi Utama">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-300 transition-colors hover:text-emerald-400"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTA & Mobile Toggle */}
        <div className="flex items-center gap-3">
          <Button
            onClick={onBookNowClick}
            className="hidden sm:inline-flex shadow-emerald-500/25"
          >
            <CalendarCheck className="size-4" />
            Booking Sekarang
          </Button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex size-10 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:border-emerald-500/40 hover:text-emerald-300 md:hidden cursor-pointer"
            aria-label={mobileMenuOpen ? "Tutup menu" : "Buka menu"}
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-800/80 bg-slate-950/95 px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={handleNavClick}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-900 hover:text-emerald-400"
              >
                {item.label}
              </a>
            ))}
            <Button
              onClick={() => {
                setMobileMenuOpen(false);
                onBookNowClick();
              }}
              className="mt-2 w-full"
            >
              <CalendarCheck className="size-4" />
              Booking Sekarang
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
