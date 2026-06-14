import React, { useEffect } from 'react';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';

const Toast = ({ message, type = 'success', onClose, duration = 3000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [onClose, duration]);

  const isSuccess = type === 'success';

  return (
    <div className="fixed bottom-4 right-4 z-50 animate-bounce-in">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border backdrop-blur-md transition-all duration-300 ${
        isSuccess 
          ? 'bg-emerald-50/90 border-emerald-200 text-emerald-800' 
          : 'bg-rose-50/90 border-rose-200 text-rose-800'
      }`}>
        {isSuccess ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
        ) : (
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
        )}
        <p className="text-sm font-medium font-sans">{message}</p>
        <button 
          onClick={onClose}
          className={`p-1 rounded-lg hover:bg-black/5 transition-colors ${
            isSuccess ? 'text-emerald-500 hover:text-emerald-700' : 'text-rose-500 hover:text-rose-700'
          }`}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Toast;
