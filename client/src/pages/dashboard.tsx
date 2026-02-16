import { useAuth } from "@/hooks/use-auth";
import { useUserBookings } from "@/hooks/use-bookings";
import { NavBar } from "@/components/nav-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { Calendar, Clock, MapPin, User as UserIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton"
import { useLocation } from "wouter";


export default function Dashboard() {
  const [, setLocation] = useLocation();

  const { user, isLoading: isAuthLoading } = useAuth();
  const { data: bookings, isLoading: isBookingsLoading } = useUserBookings();

  if (isAuthLoading) return null;
  // if (!user) {
  //   window.location.href = "/api/login";
  //   return null;
  // }
   if (!user) {
  setLocation("/login");
  
  return;
}


  return (
    <div className="min-h-screen flex flex-col bg-muted/10">
      <NavBar />
      
      <main className="flex-1 container py-12 px-4 md:px-6">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          
          {/* Sidebar Profile */}
          <Card className="w-full md:w-80 border-none shadow-md">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-4 overflow-hidden">
                {user.profileImageUrl ? (
                  <img src={user.profileImageUrl} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="w-10 h-10 text-primary" />
                )}
              </div>
              <CardTitle className="text-xl font-display">{user.firstName} {user.lastName}</CardTitle>
              <p className="text-sm text-muted-foreground">{user.email}</p>
            </CardHeader>
            <CardContent className="text-center">
              <Button variant="outline" className="w-full mt-4">Edit Profile</Button>
            </CardContent>
          </Card>

          {/* Main Content */}
          <div className="flex-1 w-full">
            <h1 className="text-3xl font-display font-bold mb-8">My Dashboard</h1>
            
            <Tabs defaultValue="bookings" className="w-full">
              <TabsList className="mb-6">
                <TabsTrigger value="bookings">Upcoming Bookings</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
              </TabsList>
              
              <TabsContent value="bookings" className="space-y-4">
                {isBookingsLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-32 w-full rounded-xl" />
                    <Skeleton className="h-32 w-full rounded-xl" />
                  </div>
                ) : bookings?.length === 0 ? (
                  <div className="text-center py-12 bg-white rounded-xl border">
                    <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold">No upcoming bookings</h3>
                    <p className="text-muted-foreground mb-4">You haven't booked any appointments yet.</p>
                    <Button asChild><a href="/">Book Now</a></Button>
                  </div>
                ) : (
                  bookings?.map((booking) => (
                    <div key={booking.id} className="bg-white rounded-xl border p-6 flex flex-col md:flex-row gap-6 shadow-sm hover:shadow-md transition-shadow">
                      <div className="h-24 w-24 md:h-32 md:w-32 rounded-lg bg-muted flex-shrink-0 overflow-hidden">
                        <img 
                          src={booking.salon.imageUrl} 
                          alt={booking.salon.name} 
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-bold text-lg">{booking.salon.name}</h3>
                            <div className="text-sm text-muted-foreground flex items-center">
                              <MapPin className="w-3 h-3 mr-1" />
                              {booking.salon.address}
                            </div>
                          </div>
                          <Badge variant={booking.status === 'confirmed' ? 'default' : 'secondary'}>
                            {booking.status}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 my-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-primary" />
                            {format(new Date(booking.bookingDate), "MMM dd, yyyy")}
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-primary" />
                            {booking.bookingTime}
                          </div>
                          <div className="flex items-center gap-2">
                            <UserIcon className="w-4 h-4 text-primary" />
                            {booking.professional.name}
                          </div>
                          <div className="font-semibold text-primary">
                            {booking.service.name}
                          </div>
                        </div>
                        
                        <div className="flex justify-between items-center pt-4 border-t">
                          <div className="text-sm font-medium">
                            Total: ${(booking.totalAmount / 100).toFixed(2)}
                          </div>
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">Reschedule</Button>
                            <Button variant="destructive" size="sm">Cancel</Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </TabsContent>
              
              <TabsContent value="history">
                <div className="text-center py-12 text-muted-foreground">
                  No past bookings found.
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  );
}
