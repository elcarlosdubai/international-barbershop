import { NextRequest, NextResponse } from "next/server";
import { BARBERS, SERVICES } from "@/data/shop";
import {
  Appointment,
  AppointmentStatus,
  readAppointments,
  writeAppointments,
} from "@/lib/appointments";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  const barberId = searchParams.get("barberId");

  const appointments = await readAppointments();
  let filtered = appointments;

  if (date) {
    filtered = filtered.filter((a) => a.date === date);
  }
  if (barberId && barberId !== "all") {
    filtered = filtered.filter((a) => a.barberId === barberId);
  }

  // Sort by date ascending, then time ascending
  filtered.sort((a, b) => {
    const cmp = a.date.localeCompare(b.date);
    return cmp !== 0 ? cmp : a.time.localeCompare(b.time);
  });

  return NextResponse.json({ appointments: filtered });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { serviceId, barberId, date, time, clientName, clientPhone, notes } = body;

    if (!serviceId || !barberId || !date || !time || !clientName?.trim() || !clientPhone?.trim()) {
      return NextResponse.json(
        { error: "Por favor completa todos los campos requeridos / Please fill all required fields." },
        { status: 400 }
      );
    }

    const service = SERVICES.find((s) => s.id === serviceId);
    if (!service) {
      return NextResponse.json({ error: "Servicio no válido / Invalid service." }, { status: 400 });
    }

    const appointments = await readAppointments();

    // Resolve "any" barber to an available barber at that date/time
    let resolvedBarberId = barberId;
    if (barberId === "any") {
      const realBarbers = BARBERS.filter((b) => b.id !== "any");
      const freeBarber = realBarbers.find(
        (b) =>
          !appointments.some(
            (a) =>
              a.status !== "cancelled" &&
              a.date === date &&
              a.time === time &&
              a.barberId === b.id
          )
      );
      if (!freeBarber) {
        return NextResponse.json(
          { error: "No hay barberos disponibles en ese horario / No barbers available at this time." },
          { status: 409 }
        );
      }
      resolvedBarberId = freeBarber.id;
    } else {
      const conflict = appointments.some(
        (a) =>
          a.status !== "cancelled" &&
          a.date === date &&
          a.time === time &&
          a.barberId === barberId
      );
      if (conflict) {
        return NextResponse.json(
          { error: "Ese horario ya está reservado / That time slot is already booked." },
          { status: 409 }
        );
      }
    }

    const barber = BARBERS.find((b) => b.id === resolvedBarberId) ?? BARBERS[1];
    const codeNumber = Math.floor(1000 + Math.random() * 9000);

    const newAppointment: Appointment = {
      id: `apt-${Date.now()}-${codeNumber}`,
      code: `INT-${codeNumber}`,
      serviceId: service.id,
      serviceName: service.name.es,
      price: service.price,
      durationMin: service.durationMin,
      barberId: barber.id,
      barberName: barber.name,
      date,
      time,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      notes: notes?.trim() || undefined,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };

    const updated = [newAppointment, ...appointments];
    await writeAppointments(updated);

    return NextResponse.json({ appointment: newAppointment }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Error procesando la reserva / Failed to process booking." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status } = body as { id?: string; status?: AppointmentStatus };

    if (!id || !status || !["confirmed", "completed", "cancelled"].includes(status)) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const appointments = await readAppointments();
    const index = appointments.findIndex((a) => a.id === id);
    if (index === -1) {
      return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
    }

    appointments[index] = { ...appointments[index], status };
    await writeAppointments(appointments);

    return NextResponse.json({ appointment: appointments[index] });
  } catch {
    return NextResponse.json({ error: "Failed to update appointment" }, { status: 500 });
  }
}
