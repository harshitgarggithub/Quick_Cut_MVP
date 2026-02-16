import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
//import { isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  //await setupAuth(app);
  registerAuthRoutes(app);

  // === SALONS ===

  app.get(api.salons.list.path, async (req, res) => {
    const salons = await storage.getSalons();
    res.json(salons);
  });

  app.get(api.salons.get.path, async (req, res) => {
    const id = parseInt(req.params.id);
    const salon = await storage.getSalon(id);
    if (!salon) {
      return res.status(404).json({ message: "Salon not found" });
    }
    const services = await storage.getServicesBySalon(id);
    const professionals = await storage.getProfessionalsBySalon(id);
    res.json({ ...salon, services, professionals });
  });

  app.post(api.salons.create.path, async (req, res) => {
    try {
      const input = api.salons.create.input.parse(req.body);
      // const user = req.user as any;
      // const salon = await storage.createSalon({ ...input, ownerId: user.claims.sub });
      const salon = await storage.createSalon({ 
  ...input, 
  ownerId: "local_dev_owner" 
});

      res.status(201).json(salon);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.salons.getOwnerSalons.path,async (req, res) => {
    // const user = req.user as any;
    // const salons = await storage.getSalonsByOwner(user.claims.sub);
    const salons = await storage.getSalonsByOwner("system_seed_owner");

    res.json(salons);
  });


  // === SERVICES & PROFESSIONALS ===

  app.get(api.services.list.path, async (req, res) => {
    const services = await storage.getServicesBySalon(parseInt(req.params.salonId));
    res.json(services);
  });

  app.get(api.professionals.list.path, async (req, res) => {
    const professionals = await storage.getProfessionalsBySalon(parseInt(req.params.salonId));
    res.json(professionals);
  });

  // === BOOKINGS ===

  app.post(api.bookings.create.path, async (req, res) => {
    try {
      const input = api.bookings.create.input.parse(req.body);
      // Validate slot availability first?
      // For MVP, just create it
      const booking = await storage.createBooking(input);
      res.status(201).json(booking);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.bookings.listUserBookings.path, async (req, res) => {
    // const user = req.user as any;
    // const bookings = await storage.getBookingsByUser(user.claims.sub);
    const bookings = await storage.getBookingsByUser("system_seed_owner");

    res.json(bookings);
  });

  app.get(api.bookings.listSalonBookings.path, async (req: any, res) => {
    // Check if user owns salon?
    //const user = req.user as any;
    const salonId = parseInt(req.params.salonId);
    const salon = await storage.getSalon(salonId);
    
    if (!salon)
{
      return res.status(403).json({ message: "Forbidden" });
    }

    const bookings = await storage.getBookingsBySalon(salonId);
    res.json(bookings);
  });

  app.patch(api.bookings.updateStatus.path, async (req: any, res) => {
    // Ideally verify ownership here too
    const { status } = req.body;
    const booking = await storage.updateBookingStatus(parseInt(req.params.id), status);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    res.json(booking);
  });

  app.get(api.bookings.getSlots.path, async (req, res) => {
    const salonId = parseInt(req.params.salonId);
    const date = req.query.date as string;
    if (!date) {
      return res.status(400).json({ message: "Date is required" });
    }
    const slots = await storage.getSlots(salonId, date);
    res.json(slots);
  });

  // Helper to seed data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const salons = await storage.getSalons();
  if (salons.length === 0) {
    console.log("Seeding database...");
    
    // Create a dummy owner user first if needed, but since users are managed via Auth0/Replit Auth,
    // we might need to rely on the first logged in user or just use a placeholder ID for seeding.
    // However, for public viewing without login, we need salons.
    // Let's create salons with a placeholder owner ID.
    const placeholderOwnerId = "system_seed_owner";
    
    // Create dummy user for relations to work
    await storage.upsertUser({
        id: placeholderOwnerId,
        email: "system@quickcut.com",
        firstName: "System",
        lastName: "Admin",
        profileImageUrl: "https://placehold.co/100"
    });

    const dummySalons = [
      {
        ownerId: placeholderOwnerId,
        name: "Luxe Cuts & Shaves",
        address: "123 Main St, Indore",
        category: "men",
        description: "Premium grooming for men.",
        imageUrl: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&q=80&w=1000",
        rating: 5
      },
      {
        ownerId: placeholderOwnerId,
        name: "Bella Beauty Spa",
        address: "456 Park Ave, Indore",
        category: "women",
        description: "Full service beauty spa.",
        imageUrl: "https://images.unsplash.com/photo-1560066984-12186d30b7eb?auto=format&fit=crop&q=80&w=1000",
        rating: 4
      },
       {
        ownerId: placeholderOwnerId,
        name: "Urban Style Studio",
        address: "789 Fashion St, Indore",
        category: "unisex",
        description: "Modern styling for everyone.",
        imageUrl: "https://images.unsplash.com/photo-1521590832896-7ea20ade7e60?auto=format&fit=crop&q=80&w=1000",
        rating: 4
      }
    ];

    for (const s of dummySalons) {
      const salon = await storage.createSalon(s);
      
      // Services
      await storage.createService({
        salonId: salon.id,
        name: "Classic Haircut",
        duration: 30,
        price: 200,
        category: "haircut",
        genderType: "men",
        description: "Standard cut with styling"
      });
      
      await storage.createService({
        salonId: salon.id,
        name: "Royal Shave",
        duration: 20,
        price: 150,
        category: "shaving",
        genderType: "men",
        description: "Hot towel shave"
      });

      // Professionals
      await storage.createProfessional({
        salonId: salon.id,
        name: "Rahul Sharma",
        specialty: "Hair Specialist",
        imageUrl: "https://randomuser.me/api/portraits/men/1.jpg"
      });
       await storage.createProfessional({
        salonId: salon.id,
        name: "Amit Verma",
        specialty: "Barber",
        imageUrl: "https://randomuser.me/api/portraits/men/2.jpg"
      });
    }
    console.log("Database seeded!");
  }
}
