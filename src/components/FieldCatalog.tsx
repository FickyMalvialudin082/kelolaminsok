"use client";

import React from "react";
import {
  Maximize2,
  Sun,
  Moon,
  Users,
  CheckCircle2,
  CalendarClock,
  Lightbulb,
} from "lucide-react";
import { AnimatedCard } from "@/components/aceternity/AnimatedCard";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FIELDS, type FieldId, formatRupiah } from "@/lib/arena-data";

interface FieldCatalogProps {
  selectedFieldId: FieldId;
  onSelectField: (fieldId: FieldId) => void;
}

export function FieldCatalog({
  selectedFieldId,
  onSelectField,
}: FieldCatalogProps) {
  return (
    <section
      id="lapangan"
      className="scroll-mt-20 border-b border-slate-800/70 bg-slate-950 py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge className="mb-3">Katalog Arena</Badge>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Pilihan Lapangan Mini Soccer
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
              Pilih lapangan sesuai kebutuhan tim Anda — dari sparing santai sore
              hari hingga pertandingan malam atmosfer stadion.
            </p>
          </div>
          <div className="text-xs text-slate-400">
            Tarif Siang: <span className="font-medium text-slate-200">08:00 - 17:00</span>{" "}
            • Tarif Malam:{" "}
            <span className="font-medium text-emerald-400">18:00 - 23:00</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {FIELDS.map((field, index) => {
            const isSelected = field.id === selectedFieldId;
            return (
              <AnimatedCard key={field.id} delay={index * 0.1}>
                <Card
                  className={`h-full justify-between transition-colors ${
                    isSelected
                      ? "border-emerald-500/60 bg-slate-900/95 ring-1 ring-emerald-500/30"
                      : "border-slate-800 bg-slate-900/80"
                  }`}
                >
                  <div>
                    <CardHeader className="pb-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge
                          variant={
                            field.id === "lapangan-b" ? "warning" : "default"
                          }
                        >
                          {field.highlight}
                        </Badge>
                        {isSelected && (
                          <Badge className="bg-emerald-500 text-slate-950 font-semibold">
                            Sedang Ditampilkan di Jadwal
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="mt-3 text-xl text-white sm:text-2xl">
                        {field.name}
                      </CardTitle>
                      <CardDescription className="text-slate-400">
                        {field.subtitle}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-5">
                      {/* Spec Grid */}
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                          <div className="flex items-center gap-1.5 text-xs text-slate-400">
                            <Maximize2 className="size-3.5 text-emerald-400" />
                            Ukuran
                          </div>
                          <p className="mt-1 text-sm font-semibold text-slate-100">
                            {field.size}
                          </p>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                          <div className="flex items-center gap-1.5 text-xs text-slate-400">
                            <Users className="size-3.5 text-emerald-400" />
                            Format Main
                          </div>
                          <p className="mt-1 text-sm font-semibold text-slate-100">
                            {field.capacity}
                          </p>
                        </div>

                        <div className="col-span-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3 sm:col-span-1">
                          <div className="flex items-center gap-1.5 text-xs text-slate-400">
                            <Lightbulb className="size-3.5 text-emerald-400" />
                            Pencahayaan
                          </div>
                          <p className="mt-1 text-sm font-semibold text-slate-100">
                            {field.lighting}
                          </p>
                        </div>
                      </div>

                      {/* Rates comparison: Day vs Night */}
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="flex items-center justify-between rounded-xl border border-slate-800/90 bg-slate-950/80 px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <Sun className="size-4 text-amber-400" />
                            <div>
                              <p className="text-xs font-medium text-slate-300">
                                Tarif Siang
                              </p>
                              <p className="text-[11px] text-slate-500">
                                08:00 - 17:00
                              </p>
                            </div>
                          </div>
                          <p className="text-base font-bold text-white">
                            {formatRupiah(field.dayRate)}
                            <span className="text-xs font-normal text-slate-400">
                              /jam
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <Moon className="size-4 text-emerald-400" />
                            <div>
                              <p className="text-xs font-medium text-emerald-200">
                                Tarif Malam
                              </p>
                              <p className="text-[11px] text-emerald-400/80">
                                18:00 - 23:00
                              </p>
                            </div>
                          </div>
                          <p className="text-base font-bold text-emerald-300">
                            {formatRupiah(field.nightRate)}
                            <span className="text-xs font-normal text-emerald-400/80">
                              /jam
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Facility Badges */}
                      <div>
                        <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                          Fasilitas Termasuk ({field.grassSpec})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {field.facilities.map((facility) => (
                            <Badge
                              key={facility}
                              variant="secondary"
                              className="gap-1.5 py-1 text-xs"
                            >
                              <CheckCircle2 className="size-3 text-emerald-400" />
                              {facility}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </div>

                  <CardFooter className="pt-6">
                    <Button
                      onClick={() => onSelectField(field.id)}
                      variant={isSelected ? "default" : "outline"}
                      className="w-full"
                    >
                      <CalendarClock className="size-4" />
                      Pilih Jadwal {field.id === "lapangan-a" ? "Lapangan A" : "Lapangan B"}
                    </Button>
                  </CardFooter>
                </Card>
              </AnimatedCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
