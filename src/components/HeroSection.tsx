"use client";

import React from "react";
import { motion } from "motion/react";
import {
  Clock,
  ShieldCheck,
  Sparkles,
  CalendarDays,
  ArrowRight,
  MapPin,
} from "lucide-react";
import { Spotlight } from "@/components/aceternity/Spotlight";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface HeroSectionProps {
  onBookNowClick: () => void;
}

const OPERATIONAL_HIGHLIGHTS = [
  {
    icon: MapPin,
    title: "2 Lapangan Rumput Sintetis",
    desc: "FIFA Quality Turf Pro & VIP Malam",
  },
  {
    icon: Clock,
    title: "Buka 08.00 - 24.00",
    desc: "Lampu stadion LED terang anti silau",
  },
  {
    icon: ShieldCheck,
    title: "Parkir & Locker Gratis",
    desc: "Shower air hangat, mushola & kantin",
  },
];

export function HeroSection({ onBookNowClick }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-slate-800/70 bg-slate-950 pt-16 pb-20 sm:pt-24 sm:pb-28">
      {/* Aceternity Stadium Spotlight Effects */}
      <Spotlight
        className="-top-40 left-0 md:-top-24 md:left-48"
        fill="#34d399"
      />
      <Spotlight
        className="-top-32 right-0 left-auto opacity-60 md:right-20"
        fill="#10b981"
      />

      {/* Stadium turf grid & radial mask */}
      <div
        aria-hidden="true"
        className="bg-stadium-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="mb-6 inline-flex justify-center"
          >
            <Badge className="gap-1.5 border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300 shadow-sm shadow-emerald-500/10">
              <Sparkles className="size-3.5 text-emerald-400" />
              Arena Mini Soccer Malam Terbaik • Standar FIFA
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="bg-gradient-to-b from-white via-slate-100 to-emerald-400 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl lg:text-6xl"
          >
            Main Mini Soccer Malam Lebih Seru di ArenaMinsok
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
          >
            Nikmati sensasi bertanding di rumput sintetis berstandar FIFA dengan
            pencahayaan floodlight stadion profesional, sistem drainase anti
            genangan, serta reservasi jadwal dan pengelolaan sewa secara instan.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24 }}
            className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row"
          >
            <Button size="lg" onClick={onBookNowClick} className="w-full sm:w-auto">
              <CalendarDays className="size-4" />
              Cek Jadwal &amp; Booking
              <ArrowRight className="size-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="w-full sm:w-auto"
            >
              <a href="#lapangan">Lihat Pilihan Lapangan</a>
            </Button>
          </motion.div>
        </div>

        {/* Operational Info Summary */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.32 }}
          className="mx-auto mt-14 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3"
        >
          {OPERATIONAL_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3.5 rounded-2xl border border-slate-800/90 bg-slate-900/75 p-4 backdrop-blur-md transition-colors hover:border-emerald-500/40"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                  <Icon className="size-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{item.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
