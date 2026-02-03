import { prisma } from "../../db/prismaClient";
import { Prisma } from "@prisma/client";

export const settingsRepo = {
  /**
   * Retrieves user settings. 
   * Uses upsert to ensure a settings record exists if it doesn't already.
   */
  async findOrCreateByUserId(userId: string) {
    return prisma.userSettings.upsert({
      where: { userId },
      update: {}, // No changes if found
      create: { 
        userId,
        theme: "light",
        notificationsEnabled: true,
      },
    });
  },

  /**
   * Updates user settings.
   * Also uses upsert to handle cases where settings might be missing.
   */
  async updateByUserId(userId: string, data: Partial<Prisma.UserSettingsUpdateInput>) {
    return prisma.userSettings.upsert({
      where: { userId },
      update: data,
      create: {
        userId,
        // Spread defaults + the new data
        theme: (data.theme as string) || "light",
        notificationsEnabled: (data.notificationsEnabled as boolean) ?? true,
      },
    });
  },

  /**
   * Check if settings exist without creating them (useful for validation)
   */
  async exists(userId: string) {
    const count = await prisma.userSettings.count({
      where: { userId },
    });
    return count > 0;
  }
};