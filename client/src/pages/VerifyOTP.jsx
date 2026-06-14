import React, { useState, useRef, useEffect, useContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle2, AlertTriangle, ArrowLeft, RefreshCw } from 'lucide-react';
import Toast from '../components/Toast';

const VerifyOTP = () => {
  const [otp, setOtp] = useState(Array(6).fill(''));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);
  const [toastMessage, setToastMessage] = useState(null);

  const { verifyOtp, login } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();
  const inputRefs = useRef([]);

  const email = location.state?.email || '';
  const debugOtp = location.state?.debugOtp || '';

  useEffect(() => {
    if (!email) {
      navigate('/login');
    }
  }, [email, navigate]);

  useEffect(() => {
    let interval = null;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleChange = (element, index) => {
    const value = element.value;
    if (isNaN(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);
    setError('');

    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim();
    if (!/^\d{6}$/.test(pasteData)) return;

    const newOtp = pasteData.split('');
    setOtp(newOtp);
    setError('');
    
    inputRefs.current[5].focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const otpString = otp.join('');
    if (otpString.length < 6) {
      setError('Please enter all 6 digits of the OTP code');
      return;
    }

    setLoading(true);
    try {
      await verifyOtp(email, otpString);
      setToastMessage({ message: 'Success! Welcome to Stockify.', type: 'success' });
      
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 1000);
    } catch (err) {
      setError(err || 'Verification failed. Try again.');
      setToastMessage({ message: err || 'Verification failed', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    setError('');
    setOtp(Array(6).fill(''));
    inputRefs.current[0].focus();

    try {
      const data = await login(email);
      setResendTimer(30);
      setToastMessage({ message: 'New OTP code sent successfully!', type: 'success' });
      if (data.otp && location.state) {
        location.state.debugOtp = data.otp;
      }
    } catch (err) {
      setError(err || 'Failed to resend OTP');
      setToastMessage({ message: err || 'Failed to resend OTP', type: 'error' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      <div className="absolute top-0 left-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        <button
          onClick={() => navigate('/login')}
          className="flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white mb-6 transition-colors duration-300 group cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Login</span>
        </button>

        <div className="bg-slate-900/50 border border-slate-800/80 backdrop-blur-xl py-8 px-6 shadow-2xl rounded-3xl sm:px-10">
          <div className="mb-6">
            <h3 className="text-2xl font-extrabold text-white">Security Verification</h3>
            <p className="text-xs text-slate-400 mt-2 font-medium leading-relaxed">
              We've sent a 6-digit OTP code to <strong className="text-slate-200 select-all">{email}</strong>. Please enter the code below.
            </p>
          </div>

          {debugOtp && (
            <div className="mb-6 px-4 py-3 bg-brand-500/10 border border-brand-500/20 rounded-xl text-brand-300 flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0 text-brand-400 mt-0.5" />
              <div className="text-xs font-semibold leading-relaxed">
                <p className="text-white">Dev Mode OTP Assistant</p>
                <p className="mt-0.5 text-brand-200">
                  Use the following code: <strong className="text-white text-sm tracking-wider select-all">{debugOtp}</strong>
                </p>
              </div>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 text-center">
                Enter 6-Digit Code
              </label>
              
              <div className="flex justify-between gap-2.5 pt-2" onPaste={handlePaste}>
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    type="text"
                    ref={(el) => (inputRefs.current[index] = el)}
                    value={digit}
                    onChange={(e) => handleChange(e.target, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    className="w-12 h-14 bg-slate-950 border border-slate-800 rounded-xl text-center text-xl font-bold text-white focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/20 transition-all duration-300"
                  />
                ))}
              </div>

              {error && (
                <p className="mt-4 text-xs text-rose-400 font-semibold flex items-center justify-center gap-1.5 animate-pulse">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl text-sm font-bold text-white bg-brand-600 hover:bg-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-lg shadow-brand-600/20"
            >
              {loading ? (
                <>
                  <div className="spinner text-white !w-4 !h-4 border-2"></div>
                  <span>Verifying Code...</span>
                </>
              ) : (
                <span>Verify & Login</span>
              )}
            </button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={handleResend}
                disabled={resendTimer > 0}
                className={`inline-flex items-center gap-1.5 text-xs font-bold transition-all duration-300 cursor-pointer ${
                  resendTimer > 0 
                    ? 'text-slate-500 hover:text-slate-500 cursor-not-allowed' 
                    : 'text-brand-400 hover:text-brand-300'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${resendTimer > 0 ? '' : 'animate-spin-hover'}`} />
                {resendTimer > 0 ? `Resend code in ${resendTimer}s` : 'Resend OTP Code'}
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

export default VerifyOTP;
