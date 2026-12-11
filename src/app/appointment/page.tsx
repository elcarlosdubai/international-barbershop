import React, { Suspense } from "react";
import AppointmentFlow from "@/components/AppointmentFlow";

export default function AppointmentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-[#8A847A]">
          Loading...
        </div>
      }
    >
      <AppointmentFlow />
    </Suspense>
  );
}
