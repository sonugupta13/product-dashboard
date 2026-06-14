const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productName: {
    type: String,
    required: [true, 'Product Name is required'],
    trim: true
  },
  productType: {
    type: String,
    required: [true, 'Product Type is required'],
    enum: {
      values: ['Foods', 'Electronics', 'Clothes', 'Beauty Products', 'Others'],
      message: '{VALUE} is not a valid product type'
    }
  },
  quantityStock: {
    type: Number,
    required: [true, 'Quantity Stock is required'],
    min: [0, 'Quantity Stock cannot be negative']
  },
  mrp: {
    type: Number,
    required: [true, 'MRP is required'],
    min: [0, 'MRP cannot be negative']
  },
  sellingPrice: {
    type: Number,
    required: [true, 'Selling Price is required'],
    min: [0, 'Selling Price cannot be negative'],
    validate: {
      validator: function(value) {
        return value <= this.mrp;
      },
      message: 'Selling Price cannot be greater than MRP ({VALUE} > MRP)'
    }
  },
  brandName: {
    type: String,
    required: [true, 'Brand Name is required'],
    trim: true
  },
  images: {
    type: [String], // Array of base64 strings or URLs
    default: []
  },
  exchangeReturn: {
    type: String,
    required: [true, 'Exchange or Return Eligibility is required'],
    enum: {
      values: ['Yes', 'No'],
      message: 'Exchange/Return Eligibility must be Yes or No'
    }
  },
  status: {
    type: String,
    enum: ['published', 'unpublished'],
    default: 'unpublished'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
