"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  type BookingRecord,
  type FieldId,
  type PaymentStatus,
  getTodayDateString,
} from "@/lib/arena-data";
import { useBookingsStorage } from "@/hooks/useBookingsStorage";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { FieldCatalog } from "@/components/FieldCatalog";
import { ScheduleBookingSection } from "@/components/ScheduleBookingSection";
import { RentalManagementDashboard } from "@/components/RentalManagementDashboard";
import { Footer } from "@/components/Footer";

function generateBookingCode(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `AM-${randomDigits}`;
}

export default function HomePage() {
  const [selectedFieldId, setSelectedFieldId] =
    useState<FieldId>("lapangan-a");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const { bookings, setBookings } = useBookingsStorage();

  // Read the current date after hydration only: with `cacheComponents` enabled,
  // touching the clock during prerender aborts the build.
  useEffect(() => {
    setSelectedDate(getTodayDateString());
  }, []);

  const scrollToSchedule = useCallback(() => {
    const el = document.getElementById("jadwal");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleSelectFieldFromCatalog = useCallback(
    (fieldId: FieldId) => {
      setSelectedFieldId(fieldId);
      scrollToSchedule();
    },
    [scrollToSchedule]
  );

  const handleCreateBooking = useCallback(
    (payload: Omit<BookingRecord, "id" | "createdAt">) => {
      const newRecord: BookingRecord = {
        ...payload,
        id: generateBookingCode(),
        createdAt: new Date().toISOString(),
      };
      setBookings((prev) => [newRecord, ...prev]);
    },
    [setBookings]
  );

  const handleUpdateStatus = useCallback(
    (id: string, nextStatus: PaymentStatus) => {
      setBookings((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, paymentStatus: nextStatus } : item
        )
      );
    },
    [setBookings]
  );

  const handleDeleteBooking = useCallback(
    (id: string) => {
      setBookings((prev) => prev.filter((item) => item.id !== id));
    },
    [setBookings]
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-50">
      <Navbar onBookNowClick={scrollToSchedule} />

      <main className="flex-1">
        <HeroSection onBookNowClick={scrollToSchedule} />

        <FieldCatalog
          selectedFieldId={selectedFieldId}
          onSelectField={handleSelectFieldFromCatalog}
        />

        <ScheduleBookingSection
          selectedFieldId={selectedFieldId}
          onFieldChange={setSelectedFieldId}
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          bookings={bookings}
          onCreateBooking={handleCreateBooking}
        />

        <RentalManagementDashboard
          bookings={bookings}
          onUpdateStatus={handleUpdateStatus}
          onDeleteBooking={handleDeleteBooking}
        />
      </main>

      <Footer />
    </div>
  );
}
