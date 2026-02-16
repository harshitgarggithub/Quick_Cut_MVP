import { z } from 'zod';
import { 
  insertSalonSchema, 
  insertServiceSchema, 
  insertProfessionalSchema, 
  insertBookingSchema,
  salons,
  services,
  professionals,
  bookings
} from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  salons: {
    list: {
      method: 'GET' as const,
      path: '/api/salons' as const,
      input: z.object({
        search: z.string().optional(),
        category: z.string().optional(),
        date: z.string().optional(), // For checking availability
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof salons.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/salons/:id' as const,
      responses: {
        200: z.custom<typeof salons.$inferSelect & { services: typeof services.$inferSelect[], professionals: typeof professionals.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/salons' as const,
      input: insertSalonSchema,
      responses: {
        201: z.custom<typeof salons.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    getOwnerSalons: {
      method: 'GET' as const,
      path: '/api/owner/salons' as const,
      responses: {
        200: z.array(z.custom<typeof salons.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    }
  },
  services: {
    list: {
      method: 'GET' as const,
      path: '/api/salons/:salonId/services' as const,
      responses: {
        200: z.array(z.custom<typeof services.$inferSelect>()),
      },
    }
  },
  professionals: {
    list: {
      method: 'GET' as const,
      path: '/api/salons/:salonId/professionals' as const,
      responses: {
        200: z.array(z.custom<typeof professionals.$inferSelect>()),
      },
    }
  },
  bookings: {
    create: {
      method: 'POST' as const,
      path: '/api/bookings' as const,
      input: insertBookingSchema,
      responses: {
        201: z.custom<typeof bookings.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    listUserBookings: {
      method: 'GET' as const,
      path: '/api/user/bookings' as const,
      responses: {
        200: z.array(z.custom<typeof bookings.$inferSelect & { salon: typeof salons.$inferSelect, service: typeof services.$inferSelect, professional: typeof professionals.$inferSelect }>()),
        401: errorSchemas.unauthorized,
      },
    },
    listSalonBookings: {
      method: 'GET' as const,
      path: '/api/salons/:salonId/bookings' as const,
      responses: {
        200: z.array(z.custom<typeof bookings.$inferSelect & { user: any, service: typeof services.$inferSelect, professional: typeof professionals.$inferSelect }>()), // user type is complex from auth
        401: errorSchemas.unauthorized,
        403: errorSchemas.unauthorized,
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/bookings/:id/status' as const,
      input: z.object({ status: z.enum(['confirmed', 'rejected']) }),
      responses: {
        200: z.custom<typeof bookings.$inferSelect>(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    getSlots: {
      method: 'GET' as const,
      path: '/api/salons/:salonId/slots' as const,
      input: z.object({ date: z.string() }),
      responses: {
        200: z.array(z.string()), // Returns available time strings e.g. ["09:00", "09:30"]
      },
    }
  }
};

// ============================================
// HELPER FUNCTIONS
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

// ============================================
// TYPE EXPORTS
// ============================================
export type SalonListResponse = z.infer<typeof api.salons.list.responses[200]>;
export type SalonDetailResponse = z.infer<typeof api.salons.get.responses[200]>;
export type BookingResponse = z.infer<typeof api.bookings.create.responses[201]>;
export type InsertSalon = z.infer<typeof insertSalonSchema>;
export type InsertBooking = z.infer<typeof insertBookingSchema>;

// export type InsertBooking = z.infer<typeof InsertBooking>;
