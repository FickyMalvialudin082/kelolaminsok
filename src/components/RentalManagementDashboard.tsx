"use client";

import React, { useMemo, useState } from "react";
import {
  Wallet,
  Clock,
  ClipboardList,
  Search,
  Trash2,
  ArrowRightCircle,
  CheckCircle2,
  Phone,
  CalendarDays,
} from "lucide-react";
import {
  type BookingRecord,
  type PaymentStatus,
  formatDateId,
  formatRupiah,
  formatSlotsSummary,
  getFieldById,
} from "@/lib/arena-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface RentalManagementDashboardProps {
  bookings: BookingRecord[];
  onUpdateStatus: (id: string, nextStatus: PaymentStatus) => void;
  onDeleteBooking: (id: string) => void;
}

const STATUS_ORDER: PaymentStatus[] = ["Menunggu", "DP", "Lunas"];

function getNextStatus(current: PaymentStatus): PaymentStatus {
  if (current === "Menunggu") return "DP";
  if (current === "DP") return "Lunas";
  return "Menunggu";
}

function getStatusBadgeVariant(
  status: PaymentStatus
): "default" | "warning" | "secondary" {
  if (status === "Lunas") return "default";
  if (status === "DP") return "warning";
  return "secondary";
}

export function RentalManagementDashboard({
  bookings,
  onUpdateStatus,
  onDeleteBooking,
}: RentalManagementDashboardProps) {
  const [activeTab, setActiveTab] = useState<string>("semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const summary = useMemo(() => {
    const totalRevenue = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
    const lunasRevenue = bookings
      .filter((b) => b.paymentStatus === "Lunas")
      .reduce((sum, b) => sum + b.totalAmount, 0);
    const dpRevenue = bookings
      .filter((b) => b.paymentStatus === "DP")
      .reduce((sum, b) => sum + Math.round(b.totalAmount * 0.5), 0);
    const totalHours = bookings.reduce((sum, b) => sum + b.slots.length, 0);

    return {
      totalRevenue,
      collectedRevenue: lunasRevenue + dpRevenue,
      totalHours,
      totalTransactions: bookings.length,
      waitingCount: bookings.filter((b) => b.paymentStatus === "Menunggu")
        .length,
      dpCount: bookings.filter((b) => b.paymentStatus === "DP").length,
      lunasCount: bookings.filter((b) => b.paymentStatus === "Lunas").length,
    };
  }, [bookings]);

  const sortedBookings = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return [...bookings]
      .filter((b) => {
        if (activeTab === "menunggu" && b.paymentStatus !== "Menunggu") {
          return false;
        }
        if (activeTab === "dp" && b.paymentStatus !== "DP") {
          return false;
        }
        if (activeTab === "lunas" && b.paymentStatus !== "Lunas") {
          return false;
        }
        if (!query) return true;
        const fieldName = getFieldById(b.fieldId).name.toLowerCase();
        return (
          b.teamName.toLowerCase().includes(query) ||
          b.id.toLowerCase().includes(query) ||
          b.whatsapp.toLowerCase().includes(query) ||
          fieldName.includes(query)
        );
      })
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return (a.slots[0] ?? 0) - (b.slots[0] ?? 0);
      });
  }, [bookings, activeTab, searchQuery]);

  const renderTransactionTable = (items: BookingRecord[]) => {
    if (items.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 px-4 py-12 text-center">
          <ClipboardList className="size-10 text-slate-600" />
          <p className="mt-3 text-sm font-semibold text-slate-300">
            Belum ada transaksi pada filter ini
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Silakan buat booking baru di bagian Jadwal atau ubah filter pencarian.
          </p>
        </div>
      );
    }

    return (
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/75 shadow-xl shadow-black/25">
        <Table>
          <TableHeader className="bg-slate-950/70">
            <TableRow>
              <TableHead>Kode &amp; Jadwal</TableHead>
              <TableHead>Lapangan</TableHead>
              <TableHead>Tim &amp; WhatsApp</TableHead>
              <TableHead>Tarif Sewa</TableHead>
              <TableHead>Status Pembayaran</TableHead>
              <TableHead className="text-right">Aksi Operator</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((booking) => {
              const field = getFieldById(booking.fieldId);
              const nextStatus = getNextStatus(booking.paymentStatus);
              const isConfirmingDelete = confirmDeleteId === booking.id;

              return (
                <TableRow key={booking.id}>
                  <TableCell>
                    <div className="flex flex-col gap-1">
                      <span className="font-mono text-xs font-semibold text-emerald-400">
                        {booking.id}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs text-slate-200">
                        <CalendarDays className="size-3 text-slate-400" />
                        {formatDateId(booking.date)}
                      </span>
                      <span className="text-xs text-slate-400">
                        {formatSlotsSummary(booking.slots)} (
                        {booking.slots.length} jam)
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <span className="text-sm font-medium text-slate-100">
                      {field.id === "lapangan-a"
                        ? "Lapangan A — Sintetis Pro"
                        : "Lapangan B — VIP Malam"}
                    </span>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-semibold text-white">
                        {booking.teamName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                        <Phone className="size-3 text-emerald-400" />
                        {booking.whatsapp}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <span className="font-semibold text-emerald-300">
                      {formatRupiah(booking.totalAmount)}
                    </span>
                  </TableCell>

                  <TableCell>
                    <div className="flex flex-col gap-1.5">
                      <Badge variant={getStatusBadgeVariant(booking.paymentStatus)}>
                        {booking.paymentStatus === "Lunas" && (
                          <CheckCircle2 className="size-3" />
                        )}
                        {booking.paymentStatus}
                      </Badge>

                      {/* Direct quick status pills for operator */}
                      <div className="flex items-center gap-1">
                        {STATUS_ORDER.map((statusOption) => (
                          <button
                            key={statusOption}
                            type="button"
                            onClick={() =>
                              onUpdateStatus(booking.id, statusOption)
                            }
                            className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                              booking.paymentStatus === statusOption
                                ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                                : "bg-slate-800/80 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
                            }`}
                            title={`Set status ke ${statusOption}`}
                          >
                            {statusOption}
                          </button>
                        ))}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {booking.paymentStatus !== "Lunas" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => onUpdateStatus(booking.id, nextStatus)}
                          title={`Ubah status ke ${nextStatus}`}
                        >
                          <ArrowRightCircle className="size-3.5 text-emerald-400" />
                          Ke {nextStatus}
                        </Button>
                      )}

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              onDeleteBooking(booking.id);
                              setConfirmDeleteId(null);
                            }}
                          >
                            Ya, Hapus
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Batal
                          </Button>
                        </div>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDeleteId(booking.id)}
                          className="text-rose-400 hover:bg-rose-500/15 hover:text-rose-300"
                          title="Batalkan / hapus jadwal sewa"
                        >
                          <Trash2 className="size-4" />
                          <span className="sr-only sm:not-sr-only">Batalkan</span>
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    );
  };

  return (
    <section id="kelola-sewa" className="scroll-mt-20 bg-slate-950 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge className="mb-3">Dashboard Operator</Badge>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Dashboard Pengelolaan Sewa
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
              Pantau ringkasan pendapatan, jam terbooking, serta kelola status
              pembayaran (<span className="text-slate-200">Menunggu</span> →{" "}
              <span className="text-amber-300">DP</span> →{" "}
              <span className="text-emerald-400">Lunas</span>) atau pembatalan
              jadwal. Semua data tersimpan otomatis di browser Anda.
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="border-slate-800 bg-slate-900/80 py-5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                Total Pendapatan Sewa
              </CardTitle>
              <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                <Wallet className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-white sm:text-3xl">
                {formatRupiah(summary.totalRevenue)}
              </p>
              <p className="mt-1 text-xs text-emerald-400">
                Dana masuk (Lunas + DP):{" "}
                {formatRupiah(summary.collectedRevenue)}
              </p>
            </CardContent>
          </Card>

          <Card className="border-slate-800 bg-slate-900/80 py-5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                Jumlah Jam Terbooking
              </CardTitle>
              <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                <Clock className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-white sm:text-3xl">
                {summary.totalHours}{" "}
                <span className="text-base font-medium text-slate-400">Jam</span>
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Akumulasi seluruh sesi Lapangan A &amp; B
              </p>
            </CardContent>
          </Card>

          <Card className="border-slate-800 bg-slate-900/80 py-5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                Total Transaksi Masuk
              </CardTitle>
              <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                <ClipboardList className="size-4" />
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-white sm:text-3xl">
                {summary.totalTransactions}{" "}
                <span className="text-base font-medium text-slate-400">
                  Booking
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {summary.lunasCount} Lunas • {summary.dpCount} DP •{" "}
                {summary.waitingCount} Menunggu
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs & Search */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <TabsList className="w-full overflow-x-auto sm:w-auto">
              <TabsTrigger value="semua">
                Semua ({summary.totalTransactions})
              </TabsTrigger>
              <TabsTrigger value="menunggu">
                Menunggu ({summary.waitingCount})
              </TabsTrigger>
              <TabsTrigger value="dp">DP ({summary.dpCount})</TabsTrigger>
              <TabsTrigger value="lunas">
                Lunas ({summary.lunasCount})
              </TabsTrigger>
            </TabsList>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                type="search"
                placeholder="Cari tim, kode, atau WA..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <TabsContent value="semua">
            {renderTransactionTable(sortedBookings)}
          </TabsContent>
          <TabsContent value="menunggu">
            {renderTransactionTable(sortedBookings)}
          </TabsContent>
          <TabsContent value="dp">
            {renderTransactionTable(sortedBookings)}
          </TabsContent>
          <TabsContent value="lunas">
            {renderTransactionTable(sortedBookings)}
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
