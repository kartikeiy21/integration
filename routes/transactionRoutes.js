const express = require("express");
const { transferMoney, getTransactions } = require("../controllers/transactionController");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/transfer", protect, transferMoney);
router.get("/history", protect, getTransactions);

module.exports = router;