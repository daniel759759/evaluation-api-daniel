import { Role } from "@prisma/client";
import { settingsRepo } from "../../modules/settings/settings.repo";
import { settingsService } from "../../modules/settings/settings.service";

jest.mock("../../modules/settings/settings.repo", () => ({
  settingsRepo: {
    findOrCreateByUserId: jest.fn(),
    updateByUserId: jest.fn(),
  },
}));

describe("SettingsService Unit Tests", () => {
  const userId = "user-123";
  const ownerUser = { id: userId, role: Role.USER };
  const adminUser = { id: "admin-999", role: Role.ADMIN };
  const strangerUser = { id: "user-456", role: Role.USER };

  
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getSettings", () => {
    it("should allow the owner to view their own settings", async () => {
      const mockSettings = { userId, theme: "light" };
      (settingsRepo.findOrCreateByUserId as jest.Mock).mockResolvedValue(mockSettings);

      const result = await settingsService.getSettings(userId, ownerUser);

      expect(result).toEqual(mockSettings);
      expect(settingsRepo.findOrCreateByUserId).toHaveBeenCalledWith(userId);
    });

    it("should allow an ADMIN to view any user's settings", async () => {
      const mockSettings = { userId, theme: "light" };
      (settingsRepo.findOrCreateByUserId as jest.Mock).mockResolvedValue(mockSettings);

      const result = await settingsService.getSettings(userId, adminUser);

      expect(result).toEqual(mockSettings);
      expect(settingsRepo.findOrCreateByUserId).toHaveBeenCalledWith(userId);
    });

    it("should throw a 403 FORBIDDEN if a user tries to view someone else's settings", async () => {
      await expect(settingsService.getSettings(userId, strangerUser))
        .rejects.toMatchObject({
          status: 403,
          code: "FORBIDDEN"
        });

      expect(settingsRepo.findOrCreateByUserId).not.toHaveBeenCalled();
    });
  });

  describe("updateSettings", () => {
    const updateData = { theme: "dark" as const };

    it("should allow the owner to update their own settings", async () => {
      const updatedSettings = { userId, ...updateData };
      (settingsRepo.updateByUserId as jest.Mock).mockResolvedValue(updatedSettings);

      const result = await settingsService.updateSettings(userId, updateData, ownerUser);

      expect(result).toEqual(updatedSettings);
      expect(settingsRepo.updateByUserId).toHaveBeenCalledWith(userId, updateData);
    });

    it("should allow an ADMIN to update any user's settings", async () => {
      const updatedSettings = { userId, ...updateData };
      (settingsRepo.updateByUserId as jest.Mock).mockResolvedValue(updatedSettings);

      const result = await settingsService.updateSettings(userId, updateData, adminUser);

      expect(result).toEqual(updatedSettings);
      expect(settingsRepo.updateByUserId).toHaveBeenCalled();
    });

    it("should throw a 403 FORBIDDEN if a user tries to update someone else's settings", async () => {
      await expect(settingsService.updateSettings(userId, updateData, strangerUser))
        .rejects.toMatchObject({
          status: 403,
          code: "FORBIDDEN"
        });

      expect(settingsRepo.updateByUserId).not.toHaveBeenCalled();
    });
  });
});