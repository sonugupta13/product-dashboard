const Product = require('../models/Product');

exports.getProducts = async (req, res) => {
  try {
    const { search, status } = req.query;
    const query = {};

    if (status) {
      query.status = status;
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { productName: searchRegex },
        { brandName: searchRegex },
        { productType: searchRegex }
      ];
    }

    const products = await Product.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ success: false, message: 'Server error while fetching products' });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const {
      productName,
      productType,
      quantityStock,
      mrp,
      sellingPrice,
      brandName,
      images,
      exchangeReturn,
      status
    } = req.body;

    if (!productName || !productType || quantityStock === undefined || mrp === undefined || sellingPrice === undefined || !brandName || !exchangeReturn) {
      return res.status(400).json({ success: false, message: 'All required fields must be filled' });
    }

    if (Number(sellingPrice) > Number(mrp)) {
      return res.status(400).json({ success: false, message: 'Selling price cannot be greater than MRP' });
    }

    const product = await Product.create({
      productName,
      productType,
      quantityStock,
      mrp,
      sellingPrice,
      brandName,
      images: images || [],
      exchangeReturn,
      status: status || 'unpublished'
    });

    res.status(201).json({
      success: true,
      message: 'Product Added Successfully',
      data: product
    });
  } catch (error) {
    console.error('Error creating product:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server error while creating product' });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      productName,
      productType,
      quantityStock,
      mrp,
      sellingPrice,
      brandName,
      images,
      exchangeReturn,
      status
    } = req.body;

    let product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    if (Number(sellingPrice) > Number(mrp)) {
      return res.status(400).json({ success: false, message: 'Selling price cannot be greater than MRP' });
    }

    product.productName = productName !== undefined ? productName : product.productName;
    product.productType = productType !== undefined ? productType : product.productType;
    product.quantityStock = quantityStock !== undefined ? quantityStock : product.quantityStock;
    product.mrp = mrp !== undefined ? mrp : product.mrp;
    product.sellingPrice = sellingPrice !== undefined ? sellingPrice : product.sellingPrice;
    product.brandName = brandName !== undefined ? brandName : product.brandName;
    product.images = images !== undefined ? images : product.images;
    product.exchangeReturn = exchangeReturn !== undefined ? exchangeReturn : product.exchangeReturn;
    product.status = status !== undefined ? status : product.status;

    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product Updated Successfully',
      data: product
    });
  } catch (error) {
    console.error('Error updating product:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server error while updating product' });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await Product.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Product Deleted Successfully'
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ success: false, message: 'Server error while deleting product' });
  }
};

exports.publishProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    product.status = 'published';
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product Published Successfully',
      data: product
    });
  } catch (error) {
    console.error('Error publishing product:', error);
    res.status(500).json({ success: false, message: 'Server error while publishing product' });
  }
};

exports.unpublishProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    product.status = 'unpublished';
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Product Unpublished Successfully',
      data: product
    });
  } catch (error) {
    console.error('Error unpublishing product:', error);
    res.status(500).json({ success: false, message: 'Server error while unpublishing product' });
  }
};
