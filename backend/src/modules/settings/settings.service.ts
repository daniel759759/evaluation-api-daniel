import { settingsRepo } from "./settings.repo";
import { UpdateSettingsInput } from "./settings.types";
import { Role } from "@prisma/client";


export const settingsService = {
  async getSettings(targetUserId: string, requestingUser: { id: string; role: Role }) {
    console.log("SettingsService.getSettings called with targetUserId:", targetUserId, "requestingUser:", requestingUser);
    if (requestingUser.role !== Role.ADMIN && requestingUser.id !== targetUserId) {
        const err: any = new Error("You do not have permission to view these settings");
        err.status = 403;
        err.code = "FORBIDDEN";
        throw err;
    }

    return settingsRepo.findOrCreateByUserId(targetUserId);
  },

  async updateSettings(
    targetUserId: string, 
    data: UpdateSettingsInput, 
    requestingUser: { id: string; role: Role }
  ) {

    if (requestingUser.role !== Role.ADMIN && requestingUser.id !== targetUserId) {
        const err: any = new Error("You do not have permission to update these settings");
        err.status = 403;
        err.code = "FORBIDDEN";
        throw err;
    }

    return settingsRepo.updateByUserId(targetUserId, data);
  }
};