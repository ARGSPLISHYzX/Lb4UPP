import { z } from 'zod';

export const CreateBatchSchema = z.object({
  productId: z.number().int().positive(),
  warehouseId: z.number().int().positive(),
  locationId: z.number().int().positive(),
  supplier: z.string().max(255),
  productionDate: z.coerce.date(),
  expiryDate: z.coerce.date(),
  quantity: z.number().nonnegative(),
});

export const UpdateProfileSchema = z.object({
  fullName: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
});