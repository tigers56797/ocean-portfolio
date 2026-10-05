"use client";

import { Toaster } from "sonner";

export function TripToaster() {
  return (
    <Toaster
      position="top-center"
      toastOptions={{
        className: "trip-toast",
        duration: 3200,
      }}
    />
  );
}
