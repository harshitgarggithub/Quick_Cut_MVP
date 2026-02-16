import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertBooking } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/lib/supabase";

export function useCreateBooking() {
  const queryClient = useQueryClient();
  const { toast } = useToast();


//   return useMutation({
//     mutationFn: async (data: InsertBooking) => {
//       const res = await fetch(api.bookings.create.path, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(data),
//         credentials: "include",
//       });

//       if (!res.ok) {
//         const error = await res.json();
//         throw new Error(error.message || "Failed to create booking");
//       }
//       return api.bookings.create.responses[201].parse(await res.json());
//     },
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: [api.bookings.listUserBookings.path] });
//       toast({ title: "Booking Confirmed!", description: "We'll see you there." });
//     },
//     onError: (error) => {
//       toast({ title: "Booking Failed", description: error.message, variant: "destructive" });
//     },
//   });
// }
return useMutation({
  mutationFn: async ({
    
    data,
    token,
  }: {
    data: InsertBooking;
    token: string;
  }) => {
    const { data: sessionData } = await supabase.auth.getSession();
const token1 = sessionData.session?.access_token;

    const res = await fetch(api.bookings.create.path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token1}`, // 🔥 important
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const error = await res.json();
      throw new Error(error.message || "Failed to create booking");
    }

    return api.bookings.create.responses[201].parse(await res.json());
  },
});
}

export function useUserBookings() {
  return useQuery({
    queryKey: [api.bookings.listUserBookings.path],
    queryFn: async () => {
      const res = await fetch(api.bookings.listUserBookings.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch bookings");
      return api.bookings.listUserBookings.responses[200].parse(await res.json());
    },
  });
}

export function useSalonBookings(salonId: number) {
  return useQuery({
    queryKey: [api.bookings.listSalonBookings.path, salonId],
    queryFn: async () => {
      const url = buildUrl(api.bookings.listSalonBookings.path, { salonId });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch salon bookings");
      return api.bookings.listSalonBookings.responses[200].parse(await res.json());
    },
    enabled: !!salonId,
  });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, status }: { id: number; status: 'confirmed' | 'rejected' }) => {
      const url = buildUrl(api.bookings.updateStatus.path, { id });
      const res = await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to update status");
      return api.bookings.updateStatus.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bookings.listSalonBookings.path] });
      toast({ title: "Status Updated", description: "Booking status has been changed." });
    },
    onError: (error) => {
      toast({ title: "Update Failed", description: error.message, variant: "destructive" });
    },
  });
}

export function useAvailableSlots(salonId: number, date: Date | undefined) {
  return useQuery({
    queryKey: [api.bookings.getSlots.path, salonId, date],
    queryFn: async () => {
      if (!date) return [];
      const dateStr = date.toISOString().split('T')[0];
      const url = `${buildUrl(api.bookings.getSlots.path, { salonId })}?date=${dateStr}`;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch slots");
      return api.bookings.getSlots.responses[200].parse(await res.json());
    },
    enabled: !!salonId && !!date,
  });
}
