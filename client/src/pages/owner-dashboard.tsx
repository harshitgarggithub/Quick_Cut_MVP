import { useAuth } from "@/hooks/use-auth";
//useSalonBookings
import { useOwnerSalons, useCreateSalon, useUpdateBookingStatus } from "@/hooks/use-salons";
import { useSalonBookings as useBookings } from "@/hooks/use-bookings";
import { NavBar } from "@/components/nav-bar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertSalonSchema } from "@shared/schema";
import { z } from "zod";
import { Loader2, Plus, Building2, CalendarCheck } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

// Mock implementation for the example - in real app would use the hook
export default function OwnerDashboard() {
  const [, setLocation] = useLocation();

  const { user, isLoading: isAuthLoading } = useAuth();
  const { data: salons, isLoading: isSalonsLoading } = useOwnerSalons();
  const { mutate: createSalon, isPending: isCreating } = useCreateSalon();
  const [selectedSalonId, setSelectedSalonId] = useState<number | null>(null);

  // Form setup
  const formSchema = insertSalonSchema.extend({
    ownerId: z.string().optional(), // handled by backend
    imageUrl: z.string().min(1, "Image URL is required"),
    rating: z.coerce.number().default(0),
  });

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = (data: any) => {
    if (!user) return;
    createSalon({ ...data, ownerId: user.id }, {
      onSuccess: () => {
        reset();
        // close dialog logic would go here
      }
    });
  };

  if (isAuthLoading) return null;
  // if (!user) {
  //   window.location.href = "/api/login";
  //   return null;
  // }
//   if (!user) {
//   return <div>Please login (Auth coming soon)</div>;
// }
if (!user) {
  setLocation("/login");
  return;
}



  return (
    <div className="min-h-screen flex flex-col bg-muted/10">
      <NavBar />
      
      <main className="flex-1 container py-12 px-4 md:px-6">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-display font-bold">Salon Management</h1>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" /> Add New Salon
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>List Your Business</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Salon Name</Label>
                  <Input id="name" {...register("name")} placeholder="e.g. Luxe Studio" />
                  {errors.name && <p className="text-sm text-destructive">{errors.name.message as string}</p>}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <select 
                    {...register("category")}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <option value="unisex">Unisex</option>
                    <option value="men">Men's Barbershop</option>
                    <option value="women">Women's Salon</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input id="address" {...register("address")} placeholder="123 Main St, City" />
                  {errors.address && <p className="text-sm text-destructive">{errors.address.message as string}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="imageUrl">Image URL</Label>
                  <Input id="imageUrl" {...register("imageUrl")} placeholder="https://..." />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input id="description" {...register("description")} placeholder="Tell us about your salon..." />
                </div>

                <Button type="submit" className="w-full" disabled={isCreating}>
                  {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Salon
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {salons?.map((salon) => (
            <Card 
              key={salon.id} 
              className={`cursor-pointer transition-all ${selectedSalonId === salon.id ? 'ring-2 ring-primary' : 'hover:shadow-md'}`}
              onClick={() => setSelectedSalonId(salon.id)}
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg font-bold">{salon.name}</CardTitle>
                <Building2 className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{salon.address}</p>
                <div className="flex justify-between items-center">
                  <span className="text-xs bg-secondary px-2 py-1 rounded-full capitalize">{salon.category}</span>
                  <Button variant="ghost" size="sm">Manage</Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!salons || salons.length === 0) && (
            <div className="col-span-3 text-center py-12 bg-white rounded-xl border border-dashed">
              <p className="text-muted-foreground">You haven't listed any salons yet.</p>
            </div>
          )}
        </div>

        {selectedSalonId && (
          <BookingsManager salonId={selectedSalonId} />
        )}
      </main>
    </div>
  );
}

function BookingsManager({ salonId }: { salonId: number }) {
  const { data: bookings, isLoading } = useBookings(salonId);
  const { mutate: updateStatus } = useUpdateBookingStatus();

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <h2 className="text-2xl font-bold font-display">Incoming Bookings</h2>
      
      {isLoading ? (
        <Loader2 className="animate-spin" />
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b">
              <tr>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {bookings?.map((booking) => (
                <tr key={booking.id} className="hover:bg-muted/5">
                  <td className="px-6 py-4 font-medium">
                    {booking.user?.firstName || 'Guest'} {booking.user?.lastName}
                  </td>
                  <td className="px-6 py-4">{booking.service.name}</td>
                  <td className="px-6 py-4">
                    {booking.bookingDate} at {booking.bookingTime}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    {booking.status === 'pending' && (
                      <>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="text-green-600 hover:text-green-700 hover:bg-green-50"
                          onClick={() => updateStatus({ id: booking.id, status: 'confirmed' })}
                        >
                          Confirm
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => updateStatus({ id: booking.id, status: 'rejected' })}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {bookings?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    No bookings found for this salon.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
