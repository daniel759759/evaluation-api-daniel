import { Response, NextFunction } from "express";
import { settingsService } from "./settings.service";
import { AuthenticatedRequest } from "../../middlewares/authGuard";
import { UpdateSettingsSchema } from "./settings.validation";

export const settingsController = {
    async getSettings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    error: {
                        code: "UNAUTHORIZED",
                        message: "Authentication required",
                    },
                });
            }
            const { id } = req.params;
            const result = await settingsService.getSettings(id, req.user!);
            res.json(result);
        } catch (error) {
            next(error);
        }
    },

    async updateSettings(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user) {
                return res.status(401).json({
                    success: false,
                    error: {
                        code: "UNAUTHORIZED",
                        message: "Authentication required",
                    },
                });
            }
            const { id } = req.params;
            const validatedData = UpdateSettingsSchema.parse(req.body);

            const result = await settingsService.updateSettings(id, validatedData, req.user!);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }
};