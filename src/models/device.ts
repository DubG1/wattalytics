import { z } from 'zod';

export const deviceSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
});

export type Device = z.infer<typeof deviceSchema>;
