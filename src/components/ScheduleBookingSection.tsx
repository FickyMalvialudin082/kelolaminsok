"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Clock,
  CheckCircle2,
  Sun,
  Moon,
  Users,
  Phone,
  CreditCard,
  Sparkles,
  AlertCircle,
  X,
} from "lucide-react";
import {
  FIELDS,
  OPERATING_HOURS,
  type BookingRecord,
  type FieldId,
  type PaymentStatus,
  calculateBookingTotal,
  formatDateId,
  formatHourRange,
  formatHourShort,
  formatRupiah,
  getFieldById,
  getOffsetDateString,
  getSlotRate,
  getTodayDateString,
  isNightHour,
} from "@/lib/arena-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ScheduleBookingSectionProps {
  selectedFieldId: FieldId;
  onFieldChange: (fieldId: FieldId) => void;
  selectedDate: string;
  onDateChange: (date: string) => void;
  bookings: BookingRecord[];
  onCreateBooking: (booking: Omit<BookingRecord, "id" | "createdAt">) => void;
}

const PAYMENT_OPTIONS: {
  value: PaymentStatus;
  label: string;
  desc: string;
}[] = [
  {
    value: "Lunas",
    label: "Lunas",
    desc: "Bayar penuh 100% saat booking",
  },
  {
    value: "DP",
    label: "DP (50%)",
    desc: "Uang muka minimal 50% di awal",
  },
  {
    value: "Menunggu",
    label: "Menunggu",
    desc: "Bayar di lokasi / konfirmasi admin",
  },
];

export function ScheduleBookingSection({
  selectedFieldId,
  onFieldChange,
  selectedDate,
  onDateChange,
  bookings,
  onCreateBooking,
}: ScheduleBookingSectionProps) {
  const [selectedSlots, setSelectedSlots] = useState<number[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [teamName, setTeamName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("DP");
  const [formError, setFormError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const [todayStr, setTodayStr] = useState("");
  const [tomorrowStr, setTomorrowStr] = useState("");

  // The current date is client-only data: reading it during prerender would
  // abort the build when `cacheComponents` is enabled.
  useEffect(() => {
    setTodayStr(getTodayDateString());
    setTomorrowStr(getOffsetDateString(1));
  }, []);

  const activeField = getFieldById(selectedFieldId);

  // Map hour -> booking record for the active field & date
  const bookedSlotMap = useMemo(() => {
    const map = new Map<number, BookingRecord>();
    for (const booking of bookings) {
      if (booking.fieldId === selectedFieldId && booking.date === selectedDate) {
        for (const hour of booking.slots) {
          map.set(hour, booking);
        }
      }
    }
    return map;
  }, [bookings, selectedFieldId, selectedDate]);

  const sortedSelectedSlots = useMemo(
    () => [...selectedSlots].sort((a, b) => a - b),
    [selectedSlots]
  );

  const totalAmount = useMemo(
    () => calculateBookingTotal(activeField, sortedSelectedSlots),
    [activeField, sortedSelectedSlots]
  );

  const handleFieldSwitch = (fieldId: FieldId) => {
    onFieldChange(fieldId);
    setSelectedSlots([]);
    setFormError(null);
  };

  const handleDateSwitch = (date: string) => {
    onDateChange(date);
    setSelectedSlots([]);
    setFormError(null);
  };

  const handleSlotClick = (hour: number) => {
    if (bookedSlotMap.has(hour)) return;
    setSuccessNotice(null);
    setFormError(null);

    setSelectedSlots((prev) => {
      if (prev.includes(hour)) {
        return prev;
      }
      return [...prev, hour];
    });
    setIsModalOpen(true);
  };

  const toggleSlotInsideModal = (hour: number) => {
    if (bookedSlotMap.has(hour)) return;
    setFormError(null);
    setSelectedSlots((prev) => {
      if (prev.includes(hour)) {
        // Keep at least 1 slot if user is editing inside modal, or allow toggle
        return prev.filter((item) => item !== hour);
      }
      return [...prev, hour];
    });
  };

  const handleSubmitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (sortedSelectedSlots.length === 0) {
      setFormError("Pilih minimal 1 slot jam bermain terlebih dahulu.");
      return;
    }

    const trimmedTeam = teamName.trim();
    if (trimmedTeam.length < 2) {
      setFormError("Nama tim minimal 2 karakter.");
      return;
    }

    const cleanedWa = whatsapp.replace(/[\s-]/g, "");
    if (!/^(\+62|62|0)8[0-9]{7,12}$/.test(cleanedWa)) {
      setFormError(
        "Masukkan nomor WhatsApp yang valid (contoh: 081234567890)."
      );
      return;
    }

    // Double-check collision
    const conflict = sortedSelectedSlots.find((h) => bookedSlotMap.has(h));
    if (conflict !== undefined) {
      setFormError(
        `Maaf, slot ${formatHourRange(conflict)} baru saja terbooking.`
      );
      return;
    }

    onCreateBooking({
      fieldId: selectedFieldId,
      date: selectedDate,
      slots: sortedSelectedSlots,
      teamName: trimmedTeam,
      whatsapp: cleanedWa,
      paymentStatus,
      totalAmount,
    });

    const summaryJam = sortedSelectedSlots
      .map((h) => formatHourShort(h))
      .join(", ");
    setSuccessNotice(
      `Booking berhasil! ${trimmedTeam} terjadwal di ${activeField.name} (${formatDateId(
        selectedDate
      )}, jam ${summaryJam}).`
    );

    setTeamName("");
    setWhatsapp("");
    setPaymentStatus("DP");
    setSelectedSlots([]);
    setIsModalOpen(false);
  };

  const availableCount = OPERATING_HOURS.length - bookedSlotMap.size;

  return (
    <section
      id="jadwal"
      className="scroll-mt-20 border-b border-slate-800/70 bg-slate-950/95 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Badge className="mb-3">Booking Real-Time</Badge>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Cek Jadwal &amp; Booking Lapangan
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
              Pilih tanggal dan lapangan, lalu klik slot jam yang{" "}
              <span className="font-medium text-emerald-400">Tersedia</span>{" "}
              untuk langsung mengisi formulir pemesanan.
            </p>
          </div>

          {/* Color Legend */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="size-3 rounded-sm border border-green-500/60 bg-green-500/20" />
              <span className="text-slate-300">Tersedia ({availableCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="size-3 rounded-sm border border-rose-500/50 bg-rose-500/20" />
              <span className="text-slate-300">
                Terbooking ({bookedSlotMap.size})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="size-3 rounded-sm bg-emerald-400 shadow-sm shadow-emerald-400/60" />
              <span className="font-medium text-emerald-300">Dipilih</span>
            </div>
          </div>
        </div>

        {/* Success Notification Banner */}
        {successNotice && (
          <div className="mb-6 flex items-start justify-between gap-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-400" />
              <div>
                <p className="font-semibold text-emerald-300">
                  Reservasi Tercatat
                </p>
                <p className="mt-0.5 text-emerald-100/90">{successNotice}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSuccessNotice(null)}
              className="rounded-md p-1 text-emerald-300/70 hover:bg-emerald-500/20 hover:text-emerald-200 cursor-pointer"
              aria-label="Tutup notifikasi"
            >
              <X className="size-4" />
            </button>
          </div>
        )}

        {/* Filter Bar: Field Selector & Date Picker */}
        <div className="mb-8 grid grid-cols-1 gap-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5 lg:grid-cols-12 lg:items-center">
          {/* Field Selector */}
          <div className="lg:col-span-7">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pilih Lapangan
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {FIELDS.map((field) => {
                const active = field.id === selectedFieldId;
                return (
                  <button
                    key={field.id}
                    type="button"
                    onClick={() => handleFieldSwitch(field.id)}
                    className={`flex flex-col items-start rounded-xl border px-4 py-3 text-left transition-all cursor-pointer ${
                      active
                        ? "border-emerald-400 bg-emerald-500/15 text-white shadow-md shadow-emerald-500/10"
                        : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700 hover:bg-slate-900"
                    }`}
                  >
                    <span className="text-sm font-semibold">{field.name}</span>
                    <span className="mt-1 text-xs text-slate-400">
                      Siang {formatRupiah(field.dayRate)} • Malam{" "}
                      <span className="text-emerald-400">
                        {formatRupiah(field.nightRate)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date Filter */}
          <div className="lg:col-span-5">
            <label
              htmlFor="booking-date"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400"
            >
              Tanggal Bermain
            </label>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Calendar className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-emerald-400" />
                <Input
                  id="booking-date"
                  type="date"
                  value={selectedDate}
                  min={todayStr}
                  onChange={(e) => handleDateSwitch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={selectedDate === todayStr ? "default" : "outline"}
                  onClick={() => handleDateSwitch(todayStr)}
                >
                  Hari Ini
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={selectedDate === tomorrowStr ? "default" : "outline"}
                  onClick={() => handleDateSwitch(tomorrowStr)}
                >
                  Besok
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Slot Jam Grid (08:00 - 23:00) */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
          {OPERATING_HOURS.map((hour) => {
            const booked = bookedSlotMap.get(hour);
            const isSelected = selectedSlots.includes(hour);
            const night = isNightHour(hour);
            const rate = getSlotRate(activeField, hour);

            let cardStyle =
              "border-green-500/30 bg-green-500/[0.07] hover:border-emerald-400 hover:bg-emerald-500/15 text-slate-100";
            if (booked) {
              cardStyle =
                "border-rose-500/25 bg-slate-900/50 text-slate-500 cursor-not-allowed opacity-80";
            } else if (isSelected) {
              cardStyle =
                "border-emerald-300 bg-emerald-500 text-slate-950 ring-2 ring-emerald-300/70 shadow-lg shadow-emerald-500/30";
            }

            return (
              <button
                key={hour}
                type="button"
                disabled={Boolean(booked)}
                onClick={() => handleSlotClick(hour)}
                className={`group relative flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all duration-150 ${
                  booked ? "" : "cursor-pointer active:scale-[0.99]"
                } ${cardStyle}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-sm font-bold ${
                      isSelected
                        ? "text-slate-950"
                        : booked
                        ? "text-slate-400"
                        : "text-white"
                    }`}
                  >
                    <Clock
                      className={`size-3.5 ${
                        isSelected
                          ? "text-slate-950"
                          : booked
                          ? "text-slate-500"
                          : "text-emerald-400"
                      }`}
                    />
                    {formatHourRange(hour)}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isSelected
                        ? "bg-slate-950/15 text-slate-950"
                        : night
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {night ? (
                      <>
                        <Moon className="size-2.5" /> Malam
                      </>
                    ) : (
                      <>
                        <Sun className="size-2.5" /> Siang
                      </>
                    )}
                  </span>
                </div>

                <div className="mt-3 flex items-end justify-between gap-2">
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        isSelected
                          ? "text-slate-950"
                          : booked
                          ? "text-slate-500 line-through"
                          : "text-emerald-300"
                      }`}
                    >
                      {formatRupiah(rate)}
                    </p>
                  </div>

                  {booked ? (
                    <span className="max-w-[115px] truncate rounded-md border border-rose-500/30 bg-rose-500/15 px-2 py-0.5 text-[11px] font-medium text-rose-300">
                      {booked.teamName}
                    </span>
                  ) : isSelected ? (
                    <span className="rounded-md bg-slate-950 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                      Dipilih
                    </span>
                  ) : (
                    <span className="rounded-md bg-green-500/15 px-2 py-0.5 text-[11px] font-medium text-green-300 group-hover:bg-emerald-400 group-hover:text-slate-950 transition-colors">
                      Tersedia
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Sticky/Inline Selected Slots Action Bar (if user closed modal while slots remain selected) */}
        {sortedSelectedSlots.length > 0 && !isModalOpen && (
          <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-500/50 bg-emerald-500/10 p-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-emerald-300">
                {sortedSelectedSlots.length} Slot Jam Dipilih (
                {sortedSelectedSlots.map((h) => formatHourShort(h)).join(", ")})
              </p>
              <p className="text-xs text-slate-300">
                {activeField.name} • {formatDateId(selectedDate)} • Total{" "}
                <span className="font-bold text-white">
                  {formatRupiah(totalAmount)}
                </span>
              </p>
            </div>
            <div className="flex w-full gap-2 sm:w-auto">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedSlots([])}
                className="flex-1 sm:flex-initial"
              >
                Reset Pilihan
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => setIsModalOpen(true)}
                className="flex-1 sm:flex-initial"
              >
                Lanjutkan Booking
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Booking Modal Dialog */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Sparkles className="size-5 text-emerald-400" />
              Form Booking Lapangan
            </DialogTitle>
            <DialogDescription>
              Lengkapi data tim Anda untuk mengunci jadwal di{" "}
              <span className="font-medium text-slate-200">
                {activeField.name}
              </span>{" "}
              pada{" "}
              <span className="font-medium text-emerald-400">
                {formatDateId(selectedDate)}
              </span>
              .
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitBooking} className="space-y-5">
            {/* Multi-hour Slot Picker inside Modal */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Slot Jam Bermain (Klik untuk tambah/kurangi jam)
                </span>
                <Badge>{sortedSelectedSlots.length} Jam</Badge>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {OPERATING_HOURS.map((hour) => {
                  const isBooked = bookedSlotMap.has(hour);
                  const active = selectedSlots.includes(hour);
                  return (
                    <button
                      key={hour}
                      type="button"
                      disabled={isBooked}
                      onClick={() => toggleSlotInsideModal(hour)}
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        isBooked
                          ? "cursor-not-allowed bg-slate-900 text-slate-600 line-through"
                          : active
                          ? "cursor-pointer bg-emerald-500 text-slate-950 font-semibold shadow-sm"
                          : "cursor-pointer border border-slate-800 bg-slate-900 text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300"
                      }`}
                    >
                      {formatHourShort(hour)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Team Name */}
            <div className="space-y-2">
              <label
                htmlFor="team-name"
                className="flex items-center gap-2 text-sm font-medium text-slate-200"
              >
                <Users className="size-4 text-emerald-400" />
                Nama Tim
              </label>
              <Input
                id="team-name"
                placeholder="Contoh: Garuda Malam FC"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                required
              />
            </div>

            {/* WhatsApp Number */}
            <div className="space-y-2">
              <label
                htmlFor="whatsapp-number"
                className="flex items-center gap-2 text-sm font-medium text-slate-200"
              >
                <Phone className="size-4 text-emerald-400" />
                Nomor WhatsApp
              </label>
              <Input
                id="whatsapp-number"
                type="tel"
                placeholder="Contoh: 081234567890"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                required
              />
            </div>

            {/* Initial Payment Status */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-slate-200">
                <CreditCard className="size-4 text-emerald-400" />
                Status Pembayaran Awal
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {PAYMENT_OPTIONS.map((option) => {
                  const active = paymentStatus === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPaymentStatus(option.value)}
                      className={`flex flex-col rounded-xl border p-3 text-left transition-all cursor-pointer ${
                        active
                          ? "border-emerald-400 bg-emerald-500/15 text-white"
                          : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      <span className="text-sm font-semibold">
                        {option.label}
                      </span>
                      <span className="mt-1 text-[11px] leading-snug text-slate-400">
                        {option.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Automatic Tariff Calculation Box */}
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span>Rincian Jam Dipilih</span>
                <span>
                  {sortedSelectedSlots.length > 0
                    ? sortedSelectedSlots
                        .map((h) => formatHourRange(h))
                        .join(", ")
                    : "Belum ada jam dipilih"}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-emerald-500/20 pt-2.5">
                <span className="text-sm font-medium text-slate-200">
                  Total Tarif Otomatis
                </span>
                <span className="text-xl font-bold text-emerald-300">
                  {formatRupiah(totalAmount)}
                </span>
              </div>
              {paymentStatus === "DP" && totalAmount > 0 && (
                <div className="mt-1.5 flex items-center justify-between text-xs text-amber-300">
                  <span>Nominal DP (50%) dibayar sekarang</span>
                  <span className="font-semibold">
                    {formatRupiah(Math.round(totalAmount * 0.5))}
                  </span>
                </div>
              )}
            </div>

            {formError && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                <AlertCircle className="size-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                Tutup
              </Button>
              <Button type="submit" disabled={sortedSelectedSlots.length === 0}>
                <CheckCircle2 className="size-4" />
                Konfirmasi Booking
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}
