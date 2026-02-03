import { z } from 'zod';
import { UpdateSettingsSchema } from './settings.validation';

export type UpdateSettingsInput = z.infer<typeof UpdateSettingsSchema>;


export interface UserSettingsResponse {
    id: string;
    theme: string;
    notificationsEnabled: boolean;
    userId: string;
    updatedAt: Date;
}