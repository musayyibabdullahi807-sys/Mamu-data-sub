const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getWallet,
  getTransactions,
  clearTransactionHistory,
  reconcileTransactionStatus,
  reconcilePendingTransactions,
  testFundWallet,
} = require("../controllers/walletController");

router.get("/", protect, getWallet);

router.get("/transactions", protect, getTransactions);
router.post("/transactions/clear-history", protect, clearTransactionHistory);
router.post("/transactions/reconcile-pending", protect, reconcilePendingTransactions);
router.get("/transactions/:reference/reconcile", protect, reconcileTransactionStatus);


// TEST ONLY
router.post("/test-fund", protect, testFundWallet);

module.exports = router;
