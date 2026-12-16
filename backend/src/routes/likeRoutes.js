const express = require("express");
const router = express.Router();
const {
  likeResource,
  unlikeResource
} = require("../controllers/likeController");
const authMiddleware = require("../middleware/authMiddleware");
router.post("/:id/like", authMiddleware, likeResource);
router.delete("/:id/like", authMiddleware, unlikeResource);
module.exports = router;