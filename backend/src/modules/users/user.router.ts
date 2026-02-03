import { Router } from "express";
import { userController } from "./user.controller";
import settingsRouter from "../settings/settings.router";

export const userRouter = Router();

// GET /users
userRouter.get("/", userController.list);

// POST /users
userRouter.post("/", userController.create);

userRouter.use("/:id/settings", settingsRouter);
