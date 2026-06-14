import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Package, CheckCircle, HelpCircle, AlertTriangle, ArrowRight, FolderKanban, ShoppingBag } from 'lucide-react';
import Toast from '../components/Toast';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get('/products');
        setProducts(response.data.data || []);
      } catch (err) {
        console.error(err);
        setToastMessage({ message: 'Failed to load dashboard statistics', type: 'error' });
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const totalProducts = products.length;
  const publishedCount = products.filter(p => p.status === 'published').length;
  const unpublishedCount = products.filter(p => p.status === 'unpublished').length;
  const outOfStockCount = products.filter(p => p.quantityStock === 0).length;

  const categories = ['Foods', 'Electronics', 'Clothes', 'Beauty Products', 'Others'];
  const categoryCounts = categories.reduce((acc, cat) => {
    acc[cat] = products.filter(p => p.productType === cat).length;
    return acc;
  }, {});

  const stats = [
    {
      title: 'Total Products',
      value: totalProducts,
      icon: Package,
      gradient: 'from-blue-500 to-indigo-600',
      shadow: 'shadow-blue-500/10',
      description: 'Items in your catalog'
    },
    {
      title: 'Published',
      value: publishedCount,
      icon: CheckCircle,
      gradient: 'from-emerald-400 to-teal-500',
      shadow: 'shadow-emerald-500/10',
      description: 'Active on customer portal'
    },
    {
      title: 'Unpublished',
      value: unpublishedCount,
      icon: HelpCircle,
      gradient: 'from-amber-400 to-orange-500',
      shadow: 'shadow-amber-500/10',
      description: 'Drafts pending review'
    },
    {
      title: 'Out of Stock',
      value: outOfStockCount,
      icon: AlertTriangle,
      gradient: outOfStockCount > 0 ? 'from-rose-500 to-red-600' : 'from-slate-400 to-slate-500',
      shadow: outOfStockCount > 0 ? 'shadow-rose-500/10' : 'shadow-slate-500/10',
      description: 'Critical inventory alerts'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="spinner text-brand-600"></div>
          <span className="text-sm font-semibold text-slate-500">Loading catalog stats...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in font-sans">
      <div className="relative overflow-hidden bg-slate-900 rounded-3xl p-8 text-white shadow-xl shadow-slate-950/20 border border-slate-800">
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-xl space-y-3">
          <span className="text-xs font-extrabold uppercase tracking-wider text-brand-400 bg-brand-500/10 border border-brand-500/20 px-3 py-1 rounded-full">
            Console Dashboard
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight font-sans">
            Welcome to Stockify Hub!
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed font-medium">
            Monitor, publish, edit, and keep track of your product stocks. Manage items across different departments in real-time.
          </p>
          <div className="pt-2">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-bold text-white bg-brand-600 hover:bg-brand-500 px-5 py-2.5 rounded-xl transition-all duration-300 shadow-lg shadow-brand-600/20 hover:shadow-brand-500/30"
            >
              <span>Manage Products</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className={`bg-white rounded-2xl border border-slate-100 p-6 flex flex-col justify-between shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${stat.shadow}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-400 uppercase tracking-wider">{stat.title}</span>
              <div className={`p-2.5 rounded-xl bg-gradient-to-tr ${stat.gradient} text-white shadow-lg`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">{stat.value}</h3>
              <p className="text-xs text-slate-500 font-medium mt-1">{stat.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Inventory Distribution</h3>
              <p className="text-xs text-slate-500 font-medium">Stock count grouped by category type</p>
            </div>
            <FolderKanban className="w-5 h-5 text-slate-400" />
          </div>

          <div className="space-y-4">
            {categories.map((cat) => {
              const count = categoryCounts[cat] || 0;
              const percentage = totalProducts > 0 ? Math.round((count / totalProducts) * 100) : 0;
              return (
                <div key={cat} className="space-y-2">
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span className="text-slate-700">{cat}</span>
                    <span className="text-slate-500">{count} {count === 1 ? 'product' : 'products'} ({percentage}%)</span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-600 rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Stock Integrity</h3>
              <ShoppingBag className="w-5 h-5 text-slate-400" />
            </div>
            <p className="text-sm text-slate-500 font-medium leading-relaxed">
              Maintain high stock levels to ensure order processing speeds. We recommend keeping at least 5 quantities of items in stock.
            </p>

            <div className="pt-2 divide-y divide-slate-100">
              <div className="py-2.5 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500">Low Stock Alert (&lt; 5)</span>
                <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                  {products.filter(p => p.quantityStock > 0 && p.quantityStock < 5).length} items
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-500">Healthy Stock (&ge; 5)</span>
                <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                  {products.filter(p => p.quantityStock >= 5).length} items
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/products"
            className="w-full text-center py-3 border border-slate-200 hover:border-brand-500 hover:text-brand-600 rounded-xl text-sm font-bold text-slate-600 transition-colors"
          >
            Review Catalog List
          </Link>
        </div>
      </div>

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

export default Home;
