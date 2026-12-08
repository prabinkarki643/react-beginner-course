import { Router, type Request, type Response } from "express";
import { registerValidator } from "../validators/auth.validator";
import { validateResult } from "../middleware/validate";
import { register } from "../controllers/authController";

const router = Router();

router.post("/register", registerValidator, validateResult, register);


export default router;