import { z } from 'zod';

export const UpdateSettingsSchema = z.object({
    theme: z.enum(["light", "dark"], {
        invalid_type_error: "Theme must be either 'light' or 'dark'",
    }).optional(),
    notificationsEnabled: z.boolean({
        invalid_type_error: "notificationsEnabled must be a boolean",
    }).optional(),
}).strict();