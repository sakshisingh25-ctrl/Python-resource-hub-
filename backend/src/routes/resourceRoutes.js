const optionalAuth = require("../middleware/optionalAuth");
const {
  createResource,
  getAllResources,
  getResourceById,
  updateResource,
  deleteResource
} = require("../controllers/resourceController");

const {
  validateResource,
  validateResourceId
} = require("../middleware/resourceValidation");

const {
  saveResource,
  unsaveResource,
  getSavedResources
} = require("../controllers/savedResourcesController");
const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
router.post("/", authMiddleware, validateResource, createResource);
router.get("/", optionalAuth, getAllResources);
router.get("/saved", authMiddleware, getSavedResources);
router.post("/:id/save", authMiddleware, validateResourceId, saveResource);
router.delete("/:id/save", authMiddleware, validateResourceId, unsaveResource);
router.get("/:id", validateResourceId, getResourceById);
router.put("/:id", authMiddleware, validateResource, validateResourceId, updateResource);
router.delete("/:id", authMiddleware, validateResourceId, deleteResource);
module.exports = router;
