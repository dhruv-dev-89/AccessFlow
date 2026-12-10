import express from "express";
import { login } from "../controllers/auth.controllers.js";
import { completePasswordReset, requestPasswordResetOtp, requestSignupOtp, resendSignupOtp, verifyPasswordResetOtp, verifySignupOtp } from "../controllers/emailOtp.controllers.js";
import { otpRateLimit } from "../middlewares/otpRateLimit.js";

const router = express.Router();

router.post("/login", login);
router.post("/signup/request-otp", otpRateLimit({ limit: 10, scope: "signup-issue" }), requestSignupOtp);
router.post("/signup/resend-otp", otpRateLimit({ limit: 10, scope: "signup-issue" }), resendSignupOtp);
router.post("/signup/verify-otp", otpRateLimit({ limit: 20, scope: "signup-verify" }), verifySignupOtp);
router.post("/password/forgot/request-otp", otpRateLimit({ limit: 10, scope: "password-reset-issue" }), requestPasswordResetOtp);
router.post("/password/forgot/verify-otp", otpRateLimit({ limit: 20, scope: "password-reset-verify" }), verifyPasswordResetOtp);
router.post("/password/forgot/reset", otpRateLimit({ limit: 10, scope: "password-reset-complete" }), completePasswordReset);

export default router;
