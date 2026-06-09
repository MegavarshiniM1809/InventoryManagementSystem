const express = require("express");
const router = express.Router();
const { addProduct, getProducts, getLowStockProducts, updateProduct, deleteProduct, restockProduct, migrateCostPrice } = require("../controllers/productController");

const { protect } = require("../middleware/authMiddleware");

// Temporarily remove authentication for testing
// router.post("/add", protect, addProduct);
// router.get("/", protect, getProducts);
// router.get("/low-stock", protect, getLowStockProducts);
// router.put("/:id", protect, updateProduct);
// router.delete("/:id", protect, deleteProduct);

router.post("/add", addProduct);
router.get("/", getProducts);
router.get("/low-stock", getLowStockProducts);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);
router.patch("/:id/restock", restockProduct);
router.post("/migrate-cost-price", migrateCostPrice);

module.exports = router;
