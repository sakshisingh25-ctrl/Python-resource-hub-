const express = require("express");
const router = express.Router();
const {registerUser,loginUser,getCurrentUser,resetPassword} = require("../controllers/authcontroller");
const authMiddleware = require("../middleware/authMiddleware");
const {
    registerValidation,
    validateRequest,
    loginValidation
} = require("../middleware/authValidation");
router.post("/register", registerValidation, validateRequest, registerUser);
router.post("/login", loginValidation, validateRequest, loginUser);
router.get("/me",authMiddleware, getCurrentUser);
router.post("/reset-password",resetPassword)
module.exports = router;