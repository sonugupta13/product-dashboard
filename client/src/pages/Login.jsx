import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { KeyRound, Mail, Phone, LayoutDashboard } from 'lucide-react';
import Toast from '../components/Toast';

const Login = () => {
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [error, setError] = useState('');
  const [loadingState, setLoadingState] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const validate = (value) => {
    if (!value) {
      return 'Email or Phone Number is required';
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    const isPhone = /^\+?[1-9]\d{1,14}$/.test(value) || /^\d{10}$/.test(value);

    if (!isEmail && !isPhone) {
      return 'Please enter a valid Email Address or Phone Number';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validationError = validate(emailOrPhone);
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoadingState(true);
    try {
      const data = await login(emailOrPhone);
      setToastMessage({ message: 'OTP sent! Please check the console.', type: 'success' });
      
      setTimeout(() => {
        navigate('/verify-otp', { state: { email: emailOrPhone.trim().toLowerCase(), debugOtp: data.otp } });
      }, 1000);
    } catch (err) {
      setError(err || 'Failed to request OTP');
      setToastMessage({ message: err || 'Something went wrong', type: 'error' });
    } finally {
      setLoadingState(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
        <div className="flex justify-center items-center gap-3">
          <div className="bg-brand-600 p-3 rounded-2xl text-white shadow-xl shadow-brand-600/30">
            <LayoutDashboard className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Stockify</h2>
        </div>
        <p className="mt-3 text-center text-sm font-semibold text-slate-400">
          MERN Product Management Portal
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        <div className="bg-slate-900/50 border border-slate-800/80 backdrop-blur-xl py-8 px-6 shadow-2xl rounded-3xl sm:px-10">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-white">Log in to your account</h3>
            <p className="text-xs text-slate-400 mt-1 font-medium">We will send a 6-digit OTP code to verify your identity.</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-400">
                Email Address or Phone
              </label>
              <div className="mt-2 relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  {emailOrPhone.includes('@') ? (
                    <Mail className="h-5 h-5 stroke-[2]" />
                  ) : (
                    <Phone className="h-5 h-5 stroke-[2]" />
                  )}
                </div>
                <input
                  id="email"
                  name="email"
                  type="text"
                  autoComplete="email"
                  required
                  placeholder="name@company.com or 10-digit number"
                  value={emailOrPhone}
                  onChange={(e) => {
                    setEmailOrPhone(e.target.value);
                    if (error) setError('');
                  }}
                  className={`block w-full pl-11 pr-4 py-3 bg-slate-950 border rounded-xl text-sm font-medium text-white placeholder-slate-500 focus:outline-none focus:ring-4 focus:ring-brand-500/20 transition-all duration-300 ${
                    error ? 'border-rose-500 focus:border-rose-500' : 'border-slate-800 focus:border-brand-500'
                  }`}
                />
              </div>
              {error && (
                <p className="mt-2 text-xs text-rose-400 font-semibold flex items-center gap-1">
                  <span>●</span> {error}
                </p>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={loadingState}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-brand-600 hover:bg-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-lg shadow-brand-600/20 hover:shadow-brand-500/30"
              >
                {loadingState ? (
                  <>
                    <div className="spinner text-white !w-4 !h-4 border-2"></div>
                    <span>Sending OTP...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4.5 h-4.5" />
                    <span>Get OTP Code</span>
                  </>
                )}
              </button>
            </div>
          </form>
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

export default Login;
