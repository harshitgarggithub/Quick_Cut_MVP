import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { api, buildUrl, type InsertSalon } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useSalons(filters?: { search?: string; category?: string; date?: string }) {
  return useQuery({
    queryKey: [api.salons.list.path, filters],
    queryFn: async () => {
      const url = filters 
        ? `${api.salons.list.path}?${new URLSearchParams(filters as any).toString()}`
        : api.salons.list.path;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch salons");
      return api.salons.list.responses[200].parse(await res.json());
    },
  });
}

export function useSalon(id: number) {
  return useQuery({
    queryKey: [api.salons.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.salons.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch salon details");
      return api.salons.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useOwnerSalons() {
  return useQuery({
    queryKey: [api.salons.getOwnerSalons.path],
    queryFn: async () => {
      const res = await fetch(api.salons.getOwnerSalons.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch owner salons");
      return api.salons.getOwnerSalons.responses[200].parse(await res.json());
    },
  });
}

export function useCreateSalon() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertSalon) => {
      const res = await fetch(api.salons.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create salon");
      }
      return api.salons.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.salons.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.salons.getOwnerSalons.path] });
      toast({ title: "Success", description: "Salon created successfully!" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: "confirmed" | "rejected" }) => {
      const url = buildUrl(api.bookings.updateStatus.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to update booking status");
      }
      return api.bookings.updateStatus.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      // Invalidate both user and salon bookings to stay in sync
      queryClient.invalidateQueries({ queryKey: [api.bookings.listUserBookings.path] });
      // We might not have the salonId here easily, so invalidate all salon bookings
      queryClient.invalidateQueries({ queryKey: ["/api/salons"] });
      toast({ title: "Success", description: `Booking ${variables.status} successfully!` });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });
}
