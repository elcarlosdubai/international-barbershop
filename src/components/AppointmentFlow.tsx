"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import BookingDrawer from "./BookingDrawer";

export default function AppointmentFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceId = searchParams.get("service") ?? undefined;
  const barberId = searchParams.get("barber") ?? undefined;

  return (
    <BookingDrawer
      open={true}
      standalone={true}
      lang="es"
      initialServiceId={serviceId}
      initialBarberId={barberId}
      onClose={() => router.push("/")}
    />
  );
}
