const express = require("express");

const {
  getPublicSettings,
  getSettings,
  updateSettings,
} = require("../controllers/settingController");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public settings
router.get("/public", getPublicSettings);

// Admin settings
router.get("/", protect, adminOnly, getSettings);
router.put("/", protect, adminOnly, updateSettings);

module.exports = router;