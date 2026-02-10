import { z } from "zod";

const StatusSchema = z.enum(["maintenance", "out_of_service", "active"]);

export const AntennaSchema = z.object({
  id: z.string(),
  name: z.string(),
  code: z.string(),
  operator: z.string(),
  type: z.string(),
  status: StatusSchema,
  powerKw: z.coerce.number(),
  heightMts: z.coerce.number(),
  neighborhood: z.string(),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  installedAt: z.string(),
});

export type Antenna = z.infer<typeof AntennaSchema>;
