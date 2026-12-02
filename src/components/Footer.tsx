import React from "react";
import { Trophy, MapPin, Clock, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-800/80 bg-slate-950 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <Trophy className="size-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">
              Arena<span className="text-emerald-400">Minsok</span>
            </p>
            <p className="text-xs text-slate-400">
              Sistem Pengelolaan &amp; Booking Lapangan Mini Soccer
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="size-3.5 text-emerald-400" />
            Jl. Stadion Utama No. 88
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5 text-emerald-400" />
            Setiap Hari 08.00 - 24.00 WIB
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Phone className="size-3.5 text-emerald-400" />
            0811-2233-4455
          </span>
        </div>
      </div>
    </footer>
  );
}
