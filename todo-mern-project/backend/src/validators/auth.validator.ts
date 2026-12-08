import { body } from "express-validator";

// Reusable pieces, so the same rule is never written twice.
const emailRule = () =>
  body("email")
    .exists({ checkFalsy: true })
    .withMessage("Email is required")
    .bail()
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail();

const passwordRule = (field: string, label: string) =>
  body(field)
    .exists({ checkFalsy: true })
    .withMessage(`${label} is required`)
    .bail()
    .isLength({ min: 6, max: 72 })
    .withMessage(`${label} must be between 6 and 72 characters`);

export const registerValidator = [
  body("name")
    .exists({ checkFalsy: true })
    .withMessage("Name is required")
    .bail()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be between 2 and 50 characters"),

  emailRule(),

  passwordRule("password", "Password"),

  body("phone")
    .exists({ checkFalsy: true })
    .withMessage("Phone number is required")
    .bail()
    .trim()
    .isLength({ min: 7, max: 20 })
    .withMessage("Phone number must be between 7 and 20 characters"),
];

export const loginValidator = [
  emailRule(),
  body("password")
    .exists({ checkFalsy: true })
    .withMessage("Password is required"),
];
