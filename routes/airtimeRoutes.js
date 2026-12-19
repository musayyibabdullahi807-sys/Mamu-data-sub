const express = require("express");

const protect = require("../middleware/authMiddleware");
const { getAirtimePhoneHistory, purchaseAirtime } = require("../controllers/airtimeController");

const router = express.Router();

router.get("/phone-history", protect, getAirtimePhoneHistory);
router.post("/purchase", protect, purchaseAirtime);

module.exports = router;
