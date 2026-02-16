import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useSalon } from "@/hooks/use-salons";
import { useCreateBooking, useAvailableSlots } from "@/hooks/use-bookings";
import { useAuth } from "@/hooks/use-auth";
import { NavBar } from "@/components/nav-bar";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { format, addDays } from "date-fns";
import { Loader2, CheckCircle2, Calendar as CalendarIcon, Clock } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function BookingPage() {
  const [match, params] = useRoute("/book/:salonId/:serviceId");
  const [, setLocation] = useLocation();
  const salonId = parseInt(params?.salonId || "0");
  const serviceId = parseInt(params?.serviceId || "0");
  
  const { data: salon, isLoading: isSalonLoading } = useSalon(salonId);
  const { user } = useAuth();
  const { mutate: createBooking, isPending } = useCreateBooking();

  const [step, setStep] = useState(1);
  const [selectedProId, setSelectedProId] = useState<number>();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>();
  const [paymentType, setPaymentType] = useState<"token" | "full">("token");

  const { data: slots, isLoading: isSlotsLoading } = useAvailableSlots(salonId, date);

  if (isSalonLoading || !salon) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;

  const service = salon.services.find(s => s.id === serviceId);
  if (!service) return <div>Service not found</div>;

  const handleBooking = async () => {
  if (!selectedProId || !date || !selectedTime) return;

  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  if (!token) {
    alert("Please login first");
    return;
  }

  createBooking({
    data: {
      salonId,
      serviceId,
      professionalId: selectedProId,
      bookingDate: format(date, "yyyy-MM-dd"),
      bookingTime: selectedTime,
      paymentType,
      totalAmount: service.price,
      paidAmount:
        paymentType === "token"
          ? Math.round(service.price * 0.2)
          : service.price,
    },
    token,
  });
};


  return (
    <div className="min-h-screen flex flex-col bg-muted/10">
      <NavBar />
      
      <main className="flex-1 container py-12 px-4 md:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Booking Steps */}
            <div className="lg:col-span-2 space-y-8">
              {/* Progress Steps */}
              <div className="flex justify-between items-center mb-8 px-4">
                {[1, 2, 3].map((s) => (
                  <div key={s} className="flex items-center">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm ${
                      step >= s ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                    }`}>
                      {s}
                    </div>
                    {s < 3 && <div className={`h-1 w-12 mx-2 ${step > s ? "bg-primary" : "bg-muted"}`} />}
                  </div>
                ))}
              </div>

              {step === 1 && (
                <div className="bg-white rounded-2xl p-6 border shadow-sm animate-in fade-in">
                  <h2 className="text-xl font-bold font-display mb-6">Select Professional</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {salon.professionals.map((pro) => (
                      <div 
                        key={pro.id}
                        onClick={() => setSelectedProId(pro.id)}
                        className={`cursor-pointer rounded-xl border p-4 flex items-center gap-4 transition-all ${
                          selectedProId === pro.id 
                            ? "border-primary bg-primary/5 ring-1 ring-primary" 
                            : "hover:border-primary/50"
                        }`}
                      >
                        <div className="h-12 w-12 rounded-full overflow-hidden bg-muted">
                          <img src={pro.imageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${pro.name}`} alt={pro.name} />
                        </div>
                        <div>
                          <div className="font-semibold">{pro.name}</div>
                          <div className="text-xs text-muted-foreground">{pro.specialty}</div>
                        </div>
                        {selectedProId === pro.id && <CheckCircle2 className="ml-auto w-5 h-5 text-primary" />}
                      </div>
                    ))}
                  </div>
                  <div className="mt-8 flex justify-end">
                    <Button disabled={!selectedProId} onClick={() => setStep(2)}>Next Step</Button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="bg-white rounded-2xl p-6 border shadow-sm animate-in fade-in">
                  <h2 className="text-xl font-bold font-display mb-6">Select Date & Time</h2>
                  <div className="flex flex-col md:flex-row gap-8">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      className="rounded-md border mx-auto md:mx-0"
                      disabled={(date) => date < new Date() || date > addDays(new Date(), 30)}
                    />
                    <div className="flex-1">
                      <div className="text-sm font-medium mb-4">Available Slots</div>
                      {isSlotsLoading ? (
                        <div className="flex justify-center py-8"><Loader2 className="animate-spin text-muted-foreground" /></div>
                      ) : (
                        <div className="grid grid-cols-3 gap-2">
                          {slots?.map((slot) => (
                            <Button
                              key={slot}
                              variant={selectedTime === slot ? "default" : "outline"}
                              size="sm"
                              onClick={() => setSelectedTime(slot)}
                              className="w-full"
                            >
                              {slot}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="mt-8 flex justify-between">
                    <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
                    <Button disabled={!date || !selectedTime} onClick={() => setStep(3)}>Next Step</Button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="bg-white rounded-2xl p-6 border shadow-sm animate-in fade-in">
                  <h2 className="text-xl font-bold font-display mb-6">Payment Options</h2>
                  <RadioGroup value={paymentType} onValueChange={(v) => setPaymentType(v as "token" | "full")}>
                    <div className={`flex items-start space-x-4 border rounded-xl p-4 cursor-pointer transition-colors ${paymentType === 'token' ? 'border-primary bg-primary/5' : ''}`}>
                      <RadioGroupItem value="token" id="token" className="mt-1" />
                      <div className="flex-1">
                        <Label htmlFor="token" className="text-base font-semibold cursor-pointer">Pay Token Amount (20%)</Label>
                        <p className="text-sm text-muted-foreground mt-1">Pay ${(service.price * 0.2 / 100).toFixed(2)} now to reserve your slot. Pay the rest at the salon.</p>
                      </div>
                    </div>
                    <div className={`flex items-start space-x-4 border rounded-xl p-4 cursor-pointer transition-colors ${paymentType === 'full' ? 'border-primary bg-primary/5' : ''}`}>
                      <RadioGroupItem value="full" id="full" className="mt-1" />
                      <div className="flex-1">
                        <Label htmlFor="full" className="text-base font-semibold cursor-pointer">Pay Full Amount (5% OFF)</Label>
                        <p className="text-sm text-muted-foreground mt-1">Pay ${(service.price * 0.95 / 100).toFixed(2)} now and save 5% on your booking.</p>
                      </div>
                    </div>
                  </RadioGroup>
                  <div className="mt-8 flex justify-between">
                    <Button variant="ghost" onClick={() => setStep(2)}>Back</Button>
                    <Button onClick={handleBooking} disabled={isPending}>
                      {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Confirm Booking
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Summary Card */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 border shadow-sm sticky top-24">
                <h3 className="font-bold text-lg mb-4">Booking Summary</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3 pb-4 border-b">
                    <div className="h-12 w-12 rounded-lg bg-muted flex-shrink-0 overflow-hidden">
                       <img src={salon.imageUrl} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="font-semibold">{salon.name}</div>
                      <div className="text-xs text-muted-foreground">{salon.address}</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Service</span>
                      <span className="font-medium">{service.name}</span>
                    </div>
                    {date && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Date</span>
                        <span className="font-medium">{format(date, "MMM dd, yyyy")}</span>
                      </div>
                    )}
                    {selectedTime && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Time</span>
                        <span className="font-medium">{selectedTime}</span>
                      </div>
                    )}
                    {selectedProId && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Professional</span>
                        <span className="font-medium">{salon.professionals.find(p => p.id === selectedProId)?.name}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="pt-4 border-t mt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span>${(service.price / 100).toFixed(2)}</span>
                    </div>
                    {paymentType === 'token' && (
                      <div className="flex justify-between text-sm text-primary mt-2">
                        <span>Pay Now (20%)</span>
                        <span>${(service.price * 0.2 / 100).toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
