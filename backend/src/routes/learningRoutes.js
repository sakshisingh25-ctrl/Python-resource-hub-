const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const router=express.Router()
const { setActiveChapter,getActiveChapter } = require("../controllers/learningController");
router.post("/active-chapter", authMiddleware, setActiveChapter);
router.get("/active-chapter", authMiddleware, getActiveChapter);

module.exports = router;