const express = require("express");
const router = express.Router();

const { signup, login } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// auth
router.post("/signup", signup);
router.post("/login", login);

// ✅ CURRENT USER (SOURCE OF TRUTH)
router.get("/me", protect, (req, res) => {
  res.json({
    user: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    },
  });
});

module.exports = router;
