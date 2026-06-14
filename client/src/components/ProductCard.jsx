import React, { useState } from 'react';
import { Edit2, Trash2, Globe, EyeOff, Layers, BadgePercent } from 'lucide-react';

const ProductCard = ({ product, onEdit, onDelete, onPublishToggle }) => {
  const [imageIndex, setImageIndex] = useState(0);

  const {
    _id,
    productName,
    productType,
    quantityStock,
    mrp,
    sellingPrice,
    brandName,
    images = [],
    exchangeReturn,
    status
  } = product;

  const discountPercent = mrp > sellingPrice ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0;
  const defaultPlaceholder = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'><rect x='3' y='3' width='18' height='18' rx='2' ry='2'/><circle cx='8.5' cy='8.5' r='1.5'/><polyline points='21 15 16 10 5 21'/></svg>";
  const currentImage = images.length > 0 ? images[imageIndex] : defaultPlaceholder;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group h-full">
      <div className="h-48 w-full bg-slate-50 relative overflow-hidden shrink-0 border-b border-slate-100 flex items-center justify-center">
        <img
          src={currentImage}
          alt={productName}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute top-3 left-3 z-10">
          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider shadow-sm backdrop-blur-md border ${
            status === 'published'
              ? 'bg-emerald-500/90 border-emerald-400 text-white'
              : 'bg-slate-700/95 border-slate-600 text-slate-200'
          }`}>
            {status}
          </span>
        </div>

        {images.length > 1 && (
          <div className="absolute bottom-3 right-3 z-10 bg-black/60 text-white backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1">
            <Layers className="w-3 h-3" />
            <span>{images.length} Images</span>
          </div>
        )}

        {images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex gap-1 bg-black/30 px-2 py-1 rounded-full backdrop-blur-sm">
            {images.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setImageIndex(idx)}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  idx === imageIndex ? 'bg-white' : 'bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-600 bg-brand-50 px-2.5 py-1 rounded-lg">
              {productType}
            </span>
            <span className="text-xs font-bold text-slate-400 truncate max-w-[120px]" title={brandName}>
              {brandName}
            </span>
          </div>
          <h4 className="font-extrabold text-slate-800 text-base leading-snug line-clamp-1 group-hover:text-brand-600 transition-colors" title={productName}>
            {productName}
          </h4>
        </div>

        <div className="flex items-end justify-between">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider leading-none">Price</p>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-slate-950">₹{sellingPrice}</span>
              {mrp > sellingPrice && (
                <span className="text-xs font-semibold text-slate-400 line-through">₹{mrp}</span>
              )}
            </div>
          </div>
          
          {discountPercent > 0 && (
            <span className="flex items-center gap-0.5 text-[10px] font-extrabold bg-rose-50 text-rose-600 px-2 py-0.5 rounded-md border border-rose-100">
              <BadgePercent className="w-3.5 h-3.5" />
              <span>{discountPercent}% OFF</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-50">
          <div className="bg-slate-50 rounded-xl p-2 flex flex-col justify-center">
            <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Inventory</span>
            <span className={`text-xs font-bold mt-0.5 ${quantityStock === 0 ? 'text-rose-600' : 'text-slate-700'}`}>
              {quantityStock === 0 ? 'Out of Stock' : `${quantityStock} In Stock`}
            </span>
          </div>
          <div className="bg-slate-50 rounded-xl p-2 flex flex-col justify-center">
            <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider">Exchange</span>
            <span className="text-xs font-bold text-slate-700 mt-0.5">
              {exchangeReturn === 'Yes' ? 'Eligible' : 'Not Eligible'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={() => onPublishToggle(_id, status)}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-300 border cursor-pointer ${
              status === 'published'
                ? 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                : 'bg-brand-600 border-brand-500 text-white hover:bg-brand-500 shadow-md shadow-brand-600/10'
            }`}
          >
            {status === 'published' ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>Unpublish</span>
              </>
            ) : (
              <>
                <Globe className="w-3.5 h-3.5" />
                <span>Publish</span>
              </>
            )}
          </button>

          <button
            onClick={() => onEdit(product)}
            title="Edit Product"
            className="p-2 border border-slate-200 rounded-xl text-slate-500 hover:text-brand-600 hover:bg-brand-50/50 hover:border-brand-300 transition-colors cursor-pointer shrink-0"
          >
            <Edit2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => onDelete(_id)}
            title="Delete Product"
            className="p-2 border border-slate-200 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50/50 hover:border-rose-300 transition-colors cursor-pointer shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
