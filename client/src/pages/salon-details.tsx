import { useRoute, useLocation } from "wouter";
import { useSalon } from "@/hooks/use-salons";
import { NavBar } from "@/components/nav-bar";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import { Star, MapPin, Clock, ShieldCheck, User } from "lucide-react";

export default function SalonDetails() {
  const [match, params] = useRoute("/salons/:id");
  const id = parseInt(params?.id || "0");
  const { data: salon, isLoading } = useSalon(id);
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <NavBar />
        <div className="container py-8 px-4 md:px-6 space-y-8">
          <Skeleton className="h-[400px] w-full rounded-3xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-6 w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!salon) return <div>Salon not found</div>;

  const handleBook = (serviceId: number) => {
    // if (!user) {
    //   window.location.href = "/api/login";
    //   return;
    // }
    setLocation(`/book/${salon.id}/${serviceId}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <NavBar />
      
      <main className="flex-1">
        {/* Header Image */}
        <div className="relative h-[300px] md:h-[400px] w-full">
          <img 
            src={salon.imageUrl || "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=1200"} 
            alt={salon.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 w-full p-6 md:p-10 text-white">
            <div className="container px-0">
              <Badge className="bg-primary hover:bg-primary mb-3 text-white border-none">{salon.category}</Badge>
              <h1 className="text-3xl md:text-5xl font-display font-bold mb-2">{salon.name}</h1>
              <div className="flex flex-col md:flex-row md:items-center gap-4 text-white/90">
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  {salon.address}
                </div>
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 mr-1" />
                  <span className="font-bold">{salon.rating}</span>
                  <span className="mx-1">•</span>
                  <span>(128 reviews)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="container px-4 py-8 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <Tabs defaultValue="services" className="w-full">
                <TabsList className="w-full justify-start h-12 bg-transparent border-b rounded-none p-0 mb-8 space-x-8">
                  <TabsTrigger 
                    value="services" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 text-base"
                  >
                    Services
                  </TabsTrigger>
                  <TabsTrigger 
                    value="professionals"
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 text-base"
                  >
                    Professionals
                  </TabsTrigger>
                  <TabsTrigger 
                    value="about"
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-0 text-base"
                  >
                    About
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="services" className="space-y-6">
                  {salon.services.map((service) => (
                    <div key={service.id} className="group flex flex-col md:flex-row md:items-center justify-between p-6 rounded-2xl border bg-card hover:border-primary/50 transition-all shadow-sm hover:shadow-md">
                      <div className="mb-4 md:mb-0">
                        <div className="flex items-center justify-between md:justify-start gap-4 mb-2">
                          <h3 className="font-bold text-lg">{service.name}</h3>
                          <Badge variant="secondary" className="text-xs">{service.duration} mins</Badge>
                        </div>
                        <p className="text-muted-foreground text-sm">{service.description || "No description available"}</p>
                      </div>
                      <div className="flex items-center justify-between md:justify-end gap-6 min-w-[200px]">
                        <div className="text-lg font-bold">
                          ${(service.price / 100).toFixed(2)}
                        </div>
                        <Button onClick={() => handleBook(service.id)}>Book</Button>
                      </div>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="professionals" className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {salon.professionals.map((pro) => (
                    <div key={pro.id} className="p-6 rounded-2xl border bg-card text-center space-y-4">
                      <div className="mx-auto h-24 w-24 rounded-full overflow-hidden bg-muted">
                        <img 
                          src={pro.imageUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${pro.name}`} 
                          alt={pro.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-bold text-lg">{pro.name}</h3>
                        <p className="text-sm text-primary font-medium">{pro.specialty}</p>
                      </div>
                    </div>
                  ))}
                </TabsContent>

                <TabsContent value="about" className="prose prose-stone max-w-none">
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    {salon.description || "Experience top-tier grooming and styling services at our salon. Our team of dedicated professionals is here to ensure you look and feel your absolute best."}
                  </p>
                  
                  <div className="mt-8 grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 p-4 bg-secondary/30 rounded-xl">
                      <ShieldCheck className="w-6 h-6 text-primary" />
                      <span className="font-medium">Verified Salon</span>
                    </div>
                    <div className="flex items-center gap-3 p-4 bg-secondary/30 rounded-xl">
                      <Clock className="w-6 h-6 text-primary" />
                      <span className="font-medium">Instant Confirmation</span>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar Info */}
            <div className="lg:col-span-1 space-y-6">
              <div className="p-6 rounded-2xl border bg-card shadow-sm sticky top-24">
                <h3 className="font-bold text-lg mb-4">Opening Hours</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Mon - Fri</span>
                    <span className="font-medium">9:00 AM - 8:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Saturday</span>
                    <span className="font-medium">10:00 AM - 6:00 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sunday</span>
                    <span className="font-medium">Closed</span>
                  </div>
                </div>
                
                <div className="mt-6 pt-6 border-t">
                  <h3 className="font-bold text-lg mb-4">Location</h3>
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center text-muted-foreground text-sm">
                    Map Placeholder
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
