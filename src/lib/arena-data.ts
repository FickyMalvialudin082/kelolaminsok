export type PaymentStatus = "Menunggu" | "DP" | "Lunas";

export type FieldId = "lapangan-a" | "lapangan-b";

export interface FieldInfo {
  id: FieldId;
  name: string;
  subtitle: string;
  size: string;
  capacity: string;
  grassSpec: string;
  lighting: string;
  dayRate: number; // 08:00 - 17:00
  nightRate: number; // 18:00 - 23:00
  facilities: string[];
  highlight: string;
}

export interface BookingRecord {
  id: string;
  fieldId: FieldId;
  date: string; // YYYY-MM-DD
  slots: number[]; // Starting hours, e.g. [19, 20] -> 19:00-20:00, 20:00-21:00
  teamName: string;
  whatsapp: string;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  createdAt: string;
}

export const OPERATING_HOURS: number[] = Array.from(
  { length: 16 },
  (_, idx) => idx + 8
); // 08 to 23

export const NIGHT_START_HOUR = 18;

export const STORAGE_KEY = "arenaminsok_bookings_v1";

export const FIELDS: FieldInfo[] = [
  {
    id: "lapangan-a",
    name: "Lapangan A — Rumput Sintetis Pro",
    subtitle: "Standar FIFA Quality • Drainase Cepat",
    size: "50m × 30m",
    capacity: "7 vs 7 / 8 vs 8",
    grassSpec: "Monofilament FIFA Pro 50mm",
    lighting: "LED Floodlight 400 Lux",
    dayRate: 350_000,
    nightRate: 550_000,
    facilities: [
      "Rumput FIFA Pro",
      "Lampu Stadion 400 Lux",
      "Bench Pemain",
      "Scoreboard Digital",
      "Free Rompi & Bola",
    ],
    highlight: "Favorit Sparring",
  },
  {
    id: "lapangan-b",
    name: "Lapangan B — Arena VIP Malam",
    subtitle: "Tribun Penonton • Pencahayaan Broadcast",
    size: "54m × 34m",
    capacity: "8 vs 8 / 9 vs 9",
    grassSpec: "Hybrid Shock-Pad Turf 55mm",
    lighting: "Pro Stadium LED 650 Lux",
    dayRate: 450_000,
    nightRate: 700_000,
    facilities: [
      "Shock-Pad Anti Cedera",
      "Tribun VIP & Atap",
      "Kamera Highlight",
      "Locker & Shower Air Hangat",
      "Sound System Arena",
    ],
    highlight: "Turnamen & VIP",
  },
];

export function getFieldById(fieldId: FieldId): FieldInfo {
  return FIELDS.find((f) => f.id === fieldId) ?? FIELDS[0];
}

export function isNightHour(hour: number): boolean {
  return hour >= NIGHT_START_HOUR;
}

export function getSlotRate(field: FieldInfo, hour: number): number {
  return isNightHour(hour) ? field.nightRate : field.dayRate;
}

export function calculateBookingTotal(field: FieldInfo, hours: number[]): number {
  return hours.reduce((sum, hour) => sum + getSlotRate(field, hour), 0);
}

export function formatHourRange(hour: number): string {
  const start = `${String(hour).padStart(2, "0")}:00`;
  const end = `${String(hour + 1).padStart(2, "0")}:00`;
  return `${start} - ${end}`;
}

export function formatHourShort(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

export function formatSlotsSummary(hours: number[]): string {
  if (hours.length === 0) return "-";
  const sorted = [...hours].sort((a, b) => a - b);
  return sorted.map((h) => formatHourRange(h)).join(", ");
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getOffsetDateString(daysOffset: number): string {
  const target = new Date();
  target.setDate(target.getDate() + daysOffset);
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, "0");
  const day = String(target.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDateId(dateString: string): string {
  if (!dateString) return "-";
  const [y, m, d] = dateString.split("-").map(Number);
  if (!y || !m || !d) return dateString;
  const dt = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dt);
}

export function createInitialBookings(): BookingRecord[] {
  const today = getTodayDateString();
  const tomorrow = getOffsetDateString(1);
  const fieldA = getFieldById("lapangan-a");
  const fieldB = getFieldById("lapangan-b");

  return [
    {
      id: "AM-2401",
      fieldId: "lapangan-a",
      date: today,
      slots: [19, 20],
      teamName: "Garuda Malam FC",
      whatsapp: "081234567890",
      paymentStatus: "Lunas",
      totalAmount: calculateBookingTotal(fieldA, [19, 20]),
      createdAt: new Date().toISOString(),
    },
    {
      id: "AM-2402",
      fieldId: "lapangan-a",
      date: today,
      slots: [16],
      teamName: "Senja United",
      whatsapp: "085712349876",
      paymentStatus: "DP",
      totalAmount: calculateBookingTotal(fieldA, [16]),
      createdAt: new Date().toISOString(),
    },
    {
      id: "AM-2403",
      fieldId: "lapangan-b",
      date: today,
      slots: [20, 21],
      teamName: "Bintang Timur Allstar",
      whatsapp: "081398765432",
      paymentStatus: "Lunas",
      totalAmount: calculateBookingTotal(fieldB, [20, 21]),
      createdAt: new Date().toISOString(),
    },
    {
      id: "AM-2404",
      fieldId: "lapangan-b",
      date: tomorrow,
      slots: [18],
      teamName: "Komunitas Kickers",
      whatsapp: "082144556677",
      paymentStatus: "Menunggu",
      totalAmount: calculateBookingTotal(fieldB, [18]),
      createdAt: new Date().toISOString(),
    },
  ];
}
