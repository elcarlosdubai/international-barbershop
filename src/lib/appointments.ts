import { promises as fs } from "fs";
import path from "path";

export type AppointmentStatus = "confirmed" | "completed" | "cancelled";

export interface Appointment {
  id: string;
  code: string;
  serviceId: string;
  serviceName: string;
  price: number;
  durationMin: number;
  barberId: string;
  barberName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  clientName: string;
  clientPhone: string;
  notes?: string;
  status: AppointmentStatus;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "appointments.json");

// Fallback in-memory store for read-only serverless environments (e.g., Vercel without external DB yet)
let memoryStore: Appointment[] | null = null;

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getSeedAppointments(): Appointment[] {
  const today = getTodayISO();
  return [
    {
      id: "seed-1",
      code: "INT-1024",
      serviceId: "cut-and-beard",
      serviceName: "Corte + Barba Deluxe",
      price: 50,
      durationMin: 55,
      barberId: "alex",
      barberName: "Alex",
      date: today,
      time: "11:00",
      clientName: "Luis Martínez",
      clientPhone: "413-555-0192",
      notes: "Mid skin fade, dejar largo arriba",
      status: "confirmed",
      createdAt: new Date().toISOString(),
    },
    {
      id: "seed-2",
      code: "INT-1025",
      serviceId: "vip-royal",
      serviceName: "Experiencia VIP Gold",
      price: 70,
      durationMin: 75,
      barberId: "carlos",
      barberName: "Carlos",
      date: today,
      time: "14:00",
      clientName: "Marcus Rivera",
      clientPhone: "413-555-0148",
      notes: "Hot towel + black mask",
      status: "confirmed",
      createdAt: new Date().toISOString(),
    },
    {
      id: "seed-3",
      code: "INT-1026",
      serviceId: "skin-fade",
      serviceName: "Skin Fade / Degradado",
      price: 35,
      durationMin: 40,
      barberId: "mateo",
      barberName: "Mateo",
      date: today,
      time: "16:30",
      clientName: "Anthony Cruz",
      clientPhone: "413-555-0177",
      status: "confirmed",
      createdAt: new Date().toISOString(),
    },
  ];
}

export async function readAppointments(): Promise<Appointment[]> {
  if (memoryStore !== null) {
    return memoryStore;
  }

  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as Appointment[];
    memoryStore = parsed;
    return parsed;
  } catch {
    const seeded = getSeedAppointments();
    memoryStore = seeded;
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DATA_FILE, JSON.stringify(seeded, null, 2), "utf-8");
    } catch {
      // Read-only filesystem fallback (e.g. Vercel serverless)
    }
    return seeded;
  }
}

export async function writeAppointments(appointments: Appointment[]): Promise<void> {
  memoryStore = appointments;
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(appointments, null, 2), "utf-8");
  } catch {
    // Gracefully stay in memory on read-only filesystems
  }
}
