import { pgTable, text, serial, integer, boolean, timestamp, varchar, date, time } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Import auth models to extend/relate
import { users } from "./models/auth";
export * from "./models/auth";

// === TABLE DEFINITIONS ===

export const salons = pgTable("salons", {
  id: serial("id").primaryKey(),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  address: text("address").notNull(),
  category: text("category").notNull(), // 'men', 'women', 'unisex'
  description: text("description"),
  imageUrl: text("image_url").notNull(),
  rating: integer("rating").default(0), // Simple 0-5 integer for MVP
  createdAt: timestamp("created_at").defaultNow(),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  salonId: integer("salon_id").notNull().references(() => salons.id),
  name: text("name").notNull(),
  duration: integer("duration").notNull(), // in minutes
  price: integer("price").notNull(), // in smallest currency unit (e.g., paise/cents) or raw amount if specified
  category: text("category").notNull(), // 'haircut', 'shaving', 'facial', 'manicure', 'pedicure'
  genderType: text("gender_type").notNull(), // 'men', 'women', 'unisex'
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const professionals = pgTable("professionals", {
  id: serial("id").primaryKey(),
  salonId: integer("salon_id").notNull().references(() => salons.id),
  name: text("name").notNull(),
  specialty: text("specialty"),
  imageUrl: text("image_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  salonId: integer("salon_id").notNull().references(() => salons.id),
  serviceId: integer("service_id").notNull().references(() => services.id),
  professionalId: integer("professional_id").notNull().references(() => professionals.id),
  bookingDate: date("booking_date").notNull(),
  bookingTime: text("booking_time").notNull(), // "09:00", "09:30"
  status: text("status").notNull().default("pending"), // 'pending', 'confirmed', 'rejected', 'completed'
  paymentType: text("payment_type").notNull(), // 'token', 'full'
  paymentStatus: text("payment_status").notNull().default("pending"), // 'pending', 'paid', 'refunded'
  totalAmount: integer("total_amount").notNull(),
  paidAmount: integer("paid_amount").notNull(),
  stripePaymentIntentId: text("stripe_payment_intent_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===

export const salonsRelations = relations(salons, ({ one, many }) => ({
  owner: one(users, {
    fields: [salons.ownerId],
    references: [users.id],
  }),
  services: many(services),
  professionals: many(professionals),
  bookings: many(bookings),
}));

export const servicesRelations = relations(services, ({ one, many }) => ({
  salon: one(salons, {
    fields: [services.salonId],
    references: [salons.id],
  }),
  bookings: many(bookings),
}));

export const professionalsRelations = relations(professionals, ({ one, many }) => ({
  salon: one(salons, {
    fields: [professionals.salonId],
    references: [salons.id],
  }),
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  user: one(users, {
    fields: [bookings.userId],
    references: [users.id],
  }),
  salon: one(salons, {
    fields: [bookings.salonId],
    references: [salons.id],
  }),
  service: one(services, {
    fields: [bookings.serviceId],
    references: [services.id],
  }),
  professional: one(professionals, {
    fields: [bookings.professionalId],
    references: [professionals.id],
  }),
}));

// === ZOD SCHEMAS ===

export const insertSalonSchema = createInsertSchema(salons).omit({ id: true, createdAt: true });
export const insertServiceSchema = createInsertSchema(services).omit({ id: true, createdAt: true });
export const insertProfessionalSchema = createInsertSchema(professionals).omit({ id: true, createdAt: true });
export const insertBookingSchema = createInsertSchema(bookings).omit({ 
  id: true, 
  createdAt: true, 
  status: true, 
  paymentStatus: true,
  stripePaymentIntentId: true,
  userId: true        // ✅ ADD THIS LINE
});


// === EXPLICIT API TYPES ===

export type Salon = typeof salons.$inferSelect;
export type InsertSalon = z.infer<typeof insertSalonSchema>;
export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Professional = typeof professionals.$inferSelect;
export type InsertProfessional = z.infer<typeof insertProfessionalSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;

export type CreateBookingRequest = InsertBooking;
export type UpdateBookingStatusRequest = { status: 'confirmed' | 'rejected' };

export type SalonWithDetails = Salon & {
  services: Service[];
  professionals: Professional[];
};

export type BookingWithDetails = Booking & {
  salon: Salon;
  service: Service;
  professional: Professional;
  user: typeof users.$inferSelect;
};
