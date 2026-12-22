const optionalAuth = require("../middleware/optionalAuth");
const {
  createResource,getAllResources,getResourceById,updateResource,deleteResource,
} = require("../controllers/resourceController");
const {
  validateResource,validateResourceId
} = require("../middleware/resourceValidation");
const {
  saveResource,unsaveResource,getSavedResources
} = require("../controllers/savedResourcesController");
const {
  startResource,getResourceHistory,completeResource
} = require("../controllers/resourceHistoryController");
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
router.post("/:id/start",authMiddleware,validateResourceId,startResource)
router.post("/", authMiddleware, validateResource, createResource);
router.post("/:id/save", authMiddleware, validateResourceId, saveResource);
router.get("/", optionalAuth, getAllResources);
router.get("/saved", authMiddleware, getSavedResources);
router.get("/history",authMiddleware,getResourceHistory);
router.get("/:id", validateResourceId, getResourceById);
router.put("/:id", authMiddleware, validateResource, validateResourceId, updateResource);
router.patch("/:id/complete",authMiddleware,completeResource)
router.delete("/:id/save", authMiddleware, validateResourceId, unsaveResource);
router.delete("/:id", authMiddleware, validateResourceId, deleteResource);
module.exports = router;
