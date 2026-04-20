import React from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Mail, Lock, User, LogIn, UserPlus, Hash, KeyRound, X, Copy, CheckCheck, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { authApi } from '../../api/client';
import cpeLogo from 'figma:asset/e0bab06897ea064f8bae211b01bf75f166c439bd.png';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    studentNumber: '',
    yearLevel: '1',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Forgot password state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState('');
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(formData.email, formData.password);
        const storedUser = JSON.parse(localStorage.getItem('dcms_user') || '{}');
        switch (storedUser.RoleName) {
          case 'SuperAdmin': navigate('/superadmin'); break;
          case 'Secretary':  navigate('/admin');      break;
          case 'Professor':  navigate('/faculty');    break;
          case 'Student':    navigate('/student');    break;
          default:           setError('Unknown role');
        }
      } else {
        const studentNumRegex = /^\d{7}$/;
        if (!studentNumRegex.test(formData.studentNumber)) {
          setError('Student number must be 7 digits (Format: YYXXXXX)');
          setLoading(false);
          return;
        }
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }
        await authApi.signup({
          studentName: formData.fullName,
          email: formData.email,
          password: formData.password,
          yearLevel: parseInt(formData.yearLevel),
        });
        alert('Account created successfully! Please login with your credentials.');
        setIsLogin(true);
        setFormData({ email: formData.email, password: '', confirmPassword: '', fullName: '', studentNumber: '', yearLevel: '1' });
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError('');
    setForgotLoading(true);
    try {
      const res = await authApi.forgotPassword(forgotEmail);
      setTempPassword(res.tempPassword);
    } catch (err: any) {
      setForgotError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleCopy = () => {
    if (tempPassword) {
      navigator.clipboard.writeText(tempPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCloseForgot = () => {
    setShowForgotModal(false);
    setForgotEmail('');
    setForgotError('');
    setTempPassword(null);
    setCopied(false);
  };

  return (
    <div className="min-h-screen bg-black relative overflow-hidden flex items-center justify-center">
      <div className="absolute top-20 left-20 w-96 h-96 bg-green-500/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-lime-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

      <div className="container mx-auto px-4 py-12 relative z-10">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <div className="w-32 h-32 mx-auto mb-4 bg-gradient-to-br from-lime-500/80 to-green-600/80 rounded-2xl flex items-center justify-center shadow-2xl shadow-green-500/30 p-4">
              <img src={cpeLogo} alt="CpE Logo" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-4xl mb-2 text-lime-400 font-black">CpE Consultation System</h1>
            <p className="text-green-400/60">Welcome back! Please login to continue.</p>
          </div>

          <div className="bg-gray-900/40 backdrop-blur-sm rounded-2xl shadow-2xl border border-green-500/30 overflow-hidden">
            <div className="grid grid-cols-2">
              <button
                onClick={() => { setIsLogin(true); setError(''); }}
                className={`py-4 font-bold transition flex items-center justify-center gap-2 ${isLogin ? 'bg-lime-500 text-black' : 'bg-black/60 text-green-400 hover:bg-black/80'}`}
              >
                <LogIn className="w-5 h-5" /> Login
              </button>
              <button
                onClick={() => { setIsLogin(false); setError(''); }}
                className={`py-4 font-bold transition flex items-center justify-center gap-2 ${!isLogin ? 'bg-lime-500 text-black' : 'bg-black/60 text-green-400 hover:bg-black/80'}`}
              >
                <UserPlus className="w-5 h-5" /> Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              {error && (
                <div className="p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-400 text-sm">{error}</div>
              )}

              {!isLogin && (
                <>
                  <div className="p-4 bg-blue-500/20 border border-blue-500 rounded-lg text-blue-300 text-sm">
                    <p className="font-bold mb-1">Student Registration Only</p>
                    <p className="text-xs">Faculty and Admin accounts must be created by administrators.</p>
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-green-400 font-medium">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400/60" />
                      <input type="text" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full pl-12 pr-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition placeholder:text-gray-600"
                        placeholder="Juan Dela Cruz" required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-green-400 font-medium">Student Number <span className="text-green-400/60 text-xs">(Format: YYXXXXX)</span></label>
                    <div className="relative">
                      <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400/60" />
                      <input type="text" value={formData.studentNumber} onChange={(e) => setFormData({ ...formData, studentNumber: e.target.value })}
                        className="w-full pl-12 pr-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition placeholder:text-gray-600"
                        placeholder="2410595" maxLength={7} required />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400/60" />
                  <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-12 pr-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition placeholder:text-gray-600"
                    placeholder="your.email@tip.edu.ph" required />
                </div>
              </div>

              <div>
                <label className="block text-sm mb-2 text-green-400 font-medium">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400/60" />
                  <input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-12 pr-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition placeholder:text-gray-600"
                    placeholder="••••••••" required minLength={6} />
                </div>
              </div>

              {!isLogin && (
                <>
                  <div>
                    <label className="block text-sm mb-2 text-green-400 font-medium">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400/60" />
                      <input type="password" value={formData.confirmPassword} onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="w-full pl-12 pr-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition placeholder:text-gray-600"
                        placeholder="••••••••" required minLength={6} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm mb-2 text-green-400 font-medium">Year Level</label>
                    <select value={formData.yearLevel} onChange={(e) => setFormData({ ...formData, yearLevel: e.target.value })}
                      className="w-full px-4 py-3.5 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition" required>
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                      <option value="5">5th Year</option>
                    </select>
                  </div>
                </>
              )}

              <button type="submit" disabled={loading}
                className="w-full bg-lime-500 text-black py-4 rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30 disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? 'Processing...' : isLogin ? 'Login' : 'Create Account'}
              </button>

              {/* Forgot Password link — only shown on Login tab */}
              {isLogin && (
                <div className="text-center pt-1">
                  <button type="button" onClick={() => setShowForgotModal(true)}
                    className="text-sm text-green-400/60 hover:text-lime-400 transition underline underline-offset-2">
                    Forgot your password?
                  </button>
                </div>
              )}
            </form>
          </div>

          {isLogin && (
            <div className="mt-6 bg-gray-900/40 backdrop-blur-sm rounded-xl p-5 border border-green-500/30">
              <p className="text-xs text-green-400/60 mb-2 font-medium">Demo Credentials:</p>
              <div className="text-xs text-green-400/80 space-y-1">
                <p>• SuperAdmin: maria.santos@tip.edu.ph</p>
                <p>• Secretary: jennifer.enriquez@tip.edu.ph</p>
                <p>• Professor: jayson.ferrer@tip.edu.ph</p>
                <p>• Student: 2410595@tip.edu.ph</p>
                <p className="text-green-400/50 mt-2">Password: password</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Forgot Password Modal ── */}
      {showForgotModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md border-2 border-green-500/50 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-lime-500 via-green-500 to-emerald-500 text-black px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5" />
                <h2 className="text-xl font-black">Reset Password</h2>
              </div>
              <button onClick={handleCloseForgot} className="p-1.5 hover:bg-black/20 rounded-lg transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              {!tempPassword ? (
                /* Step 1 — Enter email */
                <>
                  <p className="text-green-400/70 text-sm mb-5">
                    Enter your registered email address. A temporary password will be generated for you to log in.
                  </p>

                  {forgotError && (
                    <div className="mb-4 p-3 bg-red-500/20 border border-red-500 rounded-lg text-red-400 text-sm">
                      {forgotError}
                    </div>
                  )}

                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <div>
                      <label className="block text-sm mb-2 text-green-400 font-medium">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400/60" />
                        <input
                          type="email"
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          className="w-full pl-12 pr-4 py-3 bg-black/60 border border-green-500/30 text-green-400 rounded-xl focus:outline-none focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 transition placeholder:text-gray-600"
                          placeholder="your.email@tip.edu.ph"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <button type="button" onClick={handleCloseForgot}
                        className="flex-1 py-3 bg-gray-800 text-green-400 rounded-xl hover:bg-gray-700 transition font-bold border border-green-500/30 flex items-center justify-center gap-2">
                        <ArrowLeft className="w-4 h-4" /> Back
                      </button>
                      <button type="submit" disabled={forgotLoading}
                        className="flex-1 py-3 bg-lime-500 text-black rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30 disabled:opacity-50">
                        {forgotLoading ? 'Generating...' : 'Generate Password'}
                      </button>
                    </div>
                  </form>
                </>
              ) : (
                /* Step 2 — Show temp password */
                <div className="text-center">
                  <div className="w-16 h-16 bg-lime-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-lime-400">
                    <KeyRound className="w-8 h-8 text-lime-400" />
                  </div>
                  <h3 className="text-lg font-black text-green-400 mb-1">Temporary Password Ready!</h3>
                  <p className="text-sm text-green-400/60 mb-5">Use this to log in, then change your password immediately.</p>

                  <div className="flex items-center gap-2 bg-black/60 border-2 border-lime-400/50 rounded-xl px-4 py-3 mb-4">
                    <code className="flex-1 text-lime-300 font-mono text-xl tracking-widest font-bold">{tempPassword}</code>
                    <button onClick={handleCopy}
                      className={`p-2 rounded-lg transition ${copied ? 'bg-green-500/30 text-green-400' : 'bg-gray-700 text-green-400 hover:bg-gray-600'}`}>
                      {copied ? <CheckCheck className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>

                  <div className="p-3 bg-yellow-500/10 border border-yellow-400/30 rounded-lg mb-5">
                    <p className="text-xs text-yellow-300">⚠️ Save this password now. This is the only time it will be shown.</p>
                  </div>

                  <button onClick={handleCloseForgot}
                    className="w-full py-3 bg-lime-500 text-black rounded-xl hover:bg-lime-400 transition font-bold shadow-lg shadow-lime-500/30">
                    Go to Login
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
