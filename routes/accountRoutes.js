const express = require("express");
const { getMyAccount } = require("../controllers/accountController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/me", protect, getMyAccount);

module.exports = router;