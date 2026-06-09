const express = require("express");
const router = express.Router();
const { addSale, getSales, getMonthlySales, deleteSale } = require("../controllers/saleController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, addSale);
router.get("/", protect, getSales);
router.get("/monthly", protect, getMonthlySales);
router.delete("/:id", protect, deleteSale);

module.exports = router;
