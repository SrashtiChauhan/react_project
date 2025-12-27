const express = require("express");
const router = express.Router();
//const protect = require("../middleware/authMiddleware");
const { protect } = require("../middleware/authMiddleware");


// protected test route
router.get("/protected", protect, (req, res) => {
  res.json({
    message: "You are authorized 🎉",
    user: req.user,
  });
});

module.exports = router;
