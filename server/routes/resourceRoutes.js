const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const upload = require("../utils/upload");

const {
  addResource,
  uploadFile,
  deleteResource,
} = require("../controllers/resourceController");

// text / link
router.post("/add", protect, addResource);

// file upload
router.post(
  "/upload",
  protect,
  upload.single("file"),
  uploadFile
);

// delete
router.delete("/:groupId/:resourceId", protect, deleteResource);

module.exports = router;
