import { Router } from "express";
import { settingsController } from "./settings.controller";
import { validateBody } from "../../middlewares/validation";
import { UpdateSettingsSchema } from "./settings.validation";
import { requireAuth } from "../../middlewares/authGuard";

const settingsRouter = Router({ mergeParams: true });

settingsRouter.get("/", requireAuth, settingsController.getSettings);

settingsRouter.put("/", requireAuth, validateBody(UpdateSettingsSchema), settingsController.updateSettings);

export default settingsRouter;