// backend/routes/productRoutes.js
const express = require("express");
const { createProduct, getProducts,getMedicamentos, updateProduct, deleteProduct } = require("../controllers/productController");

const router = express.Router();

router.post("/", createProduct);
router.get("/", getProducts);
router.get("/medicamentos", getMedicamentos);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

module.exports = router;
