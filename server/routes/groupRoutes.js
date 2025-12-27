const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");

const {
  createGroup,
  getGroupById,
  addAdmin,
  removeMember,
  getMyGroups,
} = require("../controllers/groupController");

/* IMPORTANT ORDER */
router.get("/my-groups", protect, getMyGroups);
router.post("/create", protect, createGroup);
router.post("/add-admin", protect, addAdmin);
router.post("/remove-member", protect, removeMember);
router.get("/:groupId", protect, getGroupById);

module.exports = router;
