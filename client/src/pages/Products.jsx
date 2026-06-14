import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import Toast from '../components/Toast';
import { Plus, ShoppingBag } from 'lucide-react';

const Products = () => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('published');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const search = searchParams.get('search') || '';

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/products', {
        params: {
          status: activeTab,
          search: search
        }
      });
      setProducts(response.data.data || []);
    } catch (err) {
      console.error(err);
      setToastMessage({ message: 'Failed to fetch products', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [activeTab, search]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handlePublishToggle = async (id, currentStatus) => {
    try {
      const isPublished = currentStatus === 'published';
      const endpoint = `/products/${id}/${isPublished ? 'unpublish' : 'publish'}`;
      
      await api.patch(endpoint);
      setToastMessage({
        message: isPublished ? 'Product Unpublished Successfully' : 'Product Published Successfully',
        type: 'success'
      });
      fetchProducts();
    } catch (err) {
      console.error(err);
      setToastMessage({ message: 'Failed to update product status', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      setToastMessage({ message: 'Product Deleted Successfully', type: 'success' });
      fetchProducts();
    } catch (err) {
      console.error(err);
      setToastMessage({ message: 'Failed to delete product', type: 'error' });
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setModalOpen(true);
  };

  const handleAddClick = () => {
    setEditingProduct(null);
    setModalOpen(true);
  };

  const handleSaveProduct = async (productData) => {
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, productData);
        setToastMessage({ message: 'Product Updated Successfully', type: 'success' });
      } else {
        await api.post('/products', productData);
        setToastMessage({ message: 'Product Added Successfully', type: 'success' });
      }
      fetchProducts();
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Failed to save product';
      throw errMsg;
    }
  };

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Product Catalog</h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">Manage your stock, status and listings.</p>
        </div>

        <button
          onClick={handleAddClick}
          className="flex items-center gap-1.5 py-3 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-brand-600 hover:bg-brand-500 shadow-md shadow-brand-600/10 hover:shadow-brand-500/25 transition-all duration-300 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          <span>Add Product</span>
        </button>
      </div>

      <div className="flex items-center justify-between border-b border-slate-200">
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab('published')}
            className={`py-3 text-sm font-bold border-b-2 transition-all duration-300 cursor-pointer ${
              activeTab === 'published'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Published
          </button>
          <button
            onClick={() => setActiveTab('unpublished')}
            className={`py-3 text-sm font-bold border-b-2 transition-all duration-300 cursor-pointer ${
              activeTab === 'unpublished'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Unpublished
          </button>
        </div>

        {search && (
          <div className="text-xs text-slate-400 font-semibold bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg">
            Filtering by: <strong className="text-slate-700 select-all">{search}</strong>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="flex flex-col items-center gap-3">
            <div className="spinner text-brand-600"></div>
            <span className="text-sm font-semibold text-slate-500">Loading catalog listings...</span>
          </div>
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fade-in">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onEdit={handleEditClick}
              onDelete={handleDelete}
              onPublishToggle={handlePublishToggle}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 px-4 border border-dashed border-slate-200 rounded-3xl bg-white/50 backdrop-blur-sm max-w-xl mx-auto text-center gap-4 shadow-sm animate-fade-in mt-8">
          <div className="p-4 bg-slate-50 rounded-2xl text-slate-400 shadow-inner">
            <ShoppingBag className="w-10 h-10" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-slate-900">No products found</h3>
            <p className="text-sm text-slate-500 font-medium max-w-xs leading-relaxed">
              {search 
                ? `No results match "${search}" in the ${activeTab} tab. Try adjusting your query.`
                : `You don't have any items in the ${activeTab} category yet.`}
            </p>
          </div>
          
          <button
            onClick={handleAddClick}
            className="flex items-center gap-1.5 py-2.5 px-4 border border-transparent rounded-xl text-xs font-bold text-white bg-brand-600 hover:bg-brand-500 shadow-md shadow-brand-600/10 hover:shadow-brand-500/25 transition-all duration-300 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Product</span>
          </button>
        </div>
      )}

      <ProductModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveProduct}
        product={editingProduct}
      />

      {toastMessage && (
        <Toast
          message={toastMessage.message}
          type={toastMessage.type}
          onClose={() => setToastMessage(null)}
        />
      )}
    </div>
  );
};

export default Products;
