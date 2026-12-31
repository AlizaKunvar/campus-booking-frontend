"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createBooking, getMyBookings } from "./client-api";
import type { Booking, Resource } from "./types";

export const BOOKINGS_KEY = ["bookings", "mine"] as const;

// Q2(a)1: loading + error states come straight from this query
export function useMyBookings() {
  return useQuery({ queryKey: BOOKINGS_KEY, queryFn: getMyBookings });
}

// Q2(a)2: optimistic update with rollback
export function useCreateBooking(resources: Resource[]) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createBooking,
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: BOOKINGS_KEY });           // stop in-flight refetches overwriting us
      const previous = qc.getQueryData<Booking[]>(BOOKINGS_KEY);    // snapshot for rollback
      const name = resources.find((r) => r.id === input.resourceId)?.name ?? "Equipment";
      const optimistic: Booking = {
        id: `temp-${Date.now()}`, resourceId: input.resourceId, resourceName: name,
        quantity: input.quantity, status: "pending", createdAt: new Date().toISOString(), optimistic: true,
      };
      qc.setQueryData<Booking[]>(BOOKINGS_KEY, (old) => [optimistic, ...(old ?? [])]); // appears immediately
      return { previous };
    },
    onError: (_err, _input, ctx) => {
      qc.setQueryData(BOOKINGS_KEY, ctx?.previous);                 // rollback when API says no (e.g. 409)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: BOOKINGS_KEY }), // sync with the server's truth
  });
}
