const express = require('express');
const router = express.Router();
const {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  publishProduct,
  unpublishProduct
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected by JWT check
router.use(protect);

router.route('/')
  .get(getProducts)
  .post(createProduct);

router.route('/:id')
  .put(updateProduct)
  .delete(deleteProduct);

router.patch('/:id/publish', publishProduct);
router.patch('/:id/unpublish', unpublishProduct);

module.exports = router;
