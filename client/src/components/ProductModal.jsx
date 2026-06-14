import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Trash2, ShieldAlert } from 'lucide-react';

const ProductModal = ({ isOpen, onClose, onSave, product = null }) => {
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    productName: '',
    productType: '',
    quantityStock: '',
    mrp: '',
    sellingPrice: '',
    brandName: '',
    exchangeReturn: '',
    status: 'unpublished'
  });
  
  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (product) {
      setFormData({
        productName: product.productName || '',
        productType: product.productType || '',
        quantityStock: product.quantityStock !== undefined ? product.quantityStock : '',
        mrp: product.mrp !== undefined ? product.mrp : '',
        sellingPrice: product.sellingPrice !== undefined ? product.sellingPrice : '',
        brandName: product.brandName || '',
        exchangeReturn: product.exchangeReturn || '',
        status: product.status || 'unpublished'
      });
      setImages(product.images || []);
    } else {
      setFormData({
        productName: '',
        productType: '',
        quantityStock: '',
        mrp: '',
        sellingPrice: '',
        brandName: '',
        exchangeReturn: '',
        status: 'unpublished'
      });
      setImages([]);
    }
    setErrors({});
  }, [product, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length === 0) return;

    const loaders = files.map((file) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          resolve(reader.result);
        };
        reader.readAsDataURL(file);
      });
    });

    Promise.all(loaders).then((base64Images) => {
      setImages((prev) => [...prev, ...base64Images]);
    });
  };

  const removeImage = (indexToRemove) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.productName.trim()) {
      newErrors.productName = 'Product Name is required';
    } else if (formData.productName.trim().length < 3) {
      newErrors.productName = 'Product Name must be at least 3 characters';
    }

    if (!formData.productType) {
      newErrors.productType = 'Product Type is required';
    }

    if (formData.quantityStock === '') {
      newErrors.quantityStock = 'Quantity Stock is required';
    } else if (Number(formData.quantityStock) < 0) {
      newErrors.quantityStock = 'Quantity Stock cannot be negative';
    }

    if (formData.mrp === '') {
      newErrors.mrp = 'MRP is required';
    } else if (Number(formData.mrp) < 0) {
      newErrors.mrp = 'MRP cannot be negative';
    }

    if (formData.sellingPrice === '') {
      newErrors.sellingPrice = 'Selling Price is required';
    } else if (Number(formData.sellingPrice) < 0) {
      newErrors.sellingPrice = 'Selling Price cannot be negative';
    } else if (Number(formData.sellingPrice) > Number(formData.mrp)) {
      newErrors.sellingPrice = 'Selling Price cannot exceed MRP';
    }

    if (!formData.brandName.trim()) {
      newErrors.brandName = 'Brand Name is required';
    }

    if (!formData.exchangeReturn) {
      newErrors.exchangeReturn = 'Exchange or Return Eligibility is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        quantityStock: Number(formData.quantityStock),
        mrp: Number(formData.mrp),
        sellingPrice: Number(formData.sellingPrice),
        images
      };
      
      await onSave(payload);
      onClose();
    } catch (err) {
      console.error(err);
      setErrors((prev) => ({ ...prev, api: err }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
      ></div>

      <div className="relative bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-slate-100 z-10 animate-scale-in max-h-[90vh] flex flex-col font-sans">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {product ? 'Edit Product' : 'Add New Product'}
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Fill in the specification details below.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {errors.api && (
            <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-xs font-semibold flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <span>{errors.api}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-1.5 col-span-1 md:col-span-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Product Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="productName"
                value={formData.productName}
                onChange={handleChange}
                placeholder="Enter item name (e.g. Wireless Headset)"
                className={`w-full px-4 py-2.5 border rounded-xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all duration-300 ${
                  errors.productName ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200'
                }`}
              />
              {errors.productName && (
                <p className="text-[11px] font-semibold text-rose-500">{errors.productName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Product Type <span className="text-rose-500">*</span>
              </label>
              <select
                name="productType"
                value={formData.productType}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 border rounded-xl text-sm font-semibold bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all duration-300 ${
                  errors.productType ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200'
                }`}
              >
                <option value="">Select Category</option>
                <option value="Foods">Foods</option>
                <option value="Electronics">Electronics</option>
                <option value="Clothes">Clothes</option>
                <option value="Beauty Products">Beauty Products</option>
                <option value="Others">Others</option>
              </select>
              {errors.productType && (
                <p className="text-[11px] font-semibold text-rose-500">{errors.productType}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Brand Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                name="brandName"
                value={formData.brandName}
                onChange={handleChange}
                placeholder="Enter brand name (e.g. Sony)"
                className={`w-full px-4 py-2.5 border rounded-xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all duration-300 ${
                  errors.brandName ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200'
                }`}
              />
              {errors.brandName && (
                <p className="text-[11px] font-semibold text-rose-500">{errors.brandName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Quantity Stock <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                name="quantityStock"
                value={formData.quantityStock}
                onChange={handleChange}
                placeholder="0"
                min="0"
                className={`w-full px-4 py-2.5 border rounded-xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all duration-300 ${
                  errors.quantityStock ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200'
                }`}
              />
              {errors.quantityStock && (
                <p className="text-[11px] font-semibold text-rose-500">{errors.quantityStock}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Exchange or Return <span className="text-rose-500">*</span>
              </label>
              <select
                name="exchangeReturn"
                value={formData.exchangeReturn}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 border rounded-xl text-sm font-semibold bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all duration-300 ${
                  errors.exchangeReturn ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200'
                }`}
              >
                <option value="">Select Option</option>
                <option value="Yes">Yes (Eligible)</option>
                <option value="No">No (Non-returnable)</option>
              </select>
              {errors.exchangeReturn && (
                <p className="text-[11px] font-semibold text-rose-500">{errors.exchangeReturn}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                MRP (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                name="mrp"
                value={formData.mrp}
                onChange={handleChange}
                placeholder="0.00"
                min="0"
                className={`w-full px-4 py-2.5 border rounded-xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all duration-300 ${
                  errors.mrp ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200'
                }`}
              />
              {errors.mrp && (
                <p className="text-[11px] font-semibold text-rose-500">{errors.mrp}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Selling Price (₹) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                name="sellingPrice"
                value={formData.sellingPrice}
                onChange={handleChange}
                placeholder="0.00"
                min="0"
                className={`w-full px-4 py-2.5 border rounded-xl text-sm font-medium focus:outline-none focus:ring-4 focus:ring-brand-500/10 focus:border-brand-500 transition-all duration-300 ${
                  errors.sellingPrice ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200'
                }`}
              />
              {errors.sellingPrice && (
                <p className="text-[11px] font-semibold text-rose-500">{errors.sellingPrice}</p>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Product Images
            </label>

            <div 
              onClick={() => fileInputRef.current.click()}
              className="border-2 border-dashed border-slate-200 hover:border-brand-400 hover:bg-brand-50/10 rounded-2xl p-6 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center gap-2 group"
            >
              <div className="p-3 bg-slate-50 rounded-xl text-slate-400 group-hover:text-brand-500 group-hover:bg-brand-50 transition-colors">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-700">Click to upload images</p>
                <p className="text-xs text-slate-400 mt-0.5 font-medium">Supports multiple files</p>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 pt-2">
                {images.map((image, idx) => (
                  <div key={idx} className="relative aspect-square border border-slate-100 rounded-xl overflow-hidden group/thumb bg-slate-50 flex items-center justify-center">
                    <img 
                      src={image} 
                      alt={`Preview ${idx + 1}`} 
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center text-white cursor-pointer"
                    >
                      <Trash2 className="w-5 h-5 text-rose-200" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>

        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-sm font-bold shadow-md shadow-brand-600/10 hover:shadow-brand-500/25 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1.5"
          >
            {isSubmitting ? (
              <>
                <div className="spinner text-white !w-4 !h-4 border-2"></div>
                <span>Saving...</span>
              </>
            ) : (
              <span>Save Product</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;
