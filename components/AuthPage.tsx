
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Layers, ArrowRight, User, Mail, Lock, Camera, AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { auth } from '../services/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, sendEmailVerification, signOut, sendPasswordResetEmail, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

interface AuthPageProps {
  onSuccess: () => void;
  onBack: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess, onBack }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Success States
  const [verificationSent, setVerificationSent] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // 2FA State
  const [show2FA, setShow2FA] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    const provider = new GoogleAuthProvider();

    try {
      await signInWithPopup(auth, provider);
      onSuccess();
    } catch (err: any) {
      console.error("Google Sign In Error", err);
      let msg = "حدث خطأ أثناء تسجيل الدخول باستخدام Google.";

      // Detailed Error Handling for Developer/User context
      switch (err.code) {
        case 'auth/popup-closed-by-user':
          msg = "تم إلغاء النافذة المنبثقة من قبل المستخدم.";
          break;
        case 'auth/cancelled-popup-request':
          msg = "تم إلغاء طلب النافذة المنبثقة.";
          break;
        case 'auth/popup-blocked':
          msg = "تم حظر النافذة المنبثقة بواسطة المتصفح. يرجى السماح للنوافذ المنبثقة لهذا الموقع.";
          break;
        case 'auth/operation-not-allowed':
          msg = "تنبيه للمطور: يجب تفعيل موفر Google في لوحة تحكم Firebase Console -> Authentication -> Sign-in method.";
          break;
        case 'auth/unauthorized-domain':
          msg = `تنبيه للمطور: النطاق الحالي (${window.location.hostname}) غير مصرح له. يرجى إضافته إلى Authorized Domains في إعدادات Firebase Authentication.`;
          break;
        default:
          if (err.message) {
            msg = `خطأ: ${err.message}`;
          }
      }

      setError(msg);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isRegistering) {
        // Validation
        if (password !== confirmPassword) {
          throw new Error("passwords_mismatch");
        }

        // Sign Up
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);

        // Update Profile
        if (name) {
          await updateProfile(userCredential.user, {
            displayName: name
          });
        }

        // Send Verification Email
        await sendEmailVerification(userCredential.user);

        // Sign out immediately so they aren't logged in without verification
        await signOut(auth);

        // Show verification screen
        setVerificationSent(true);

      } else {
        // Login
        const userCredential = await signInWithEmailAndPassword(auth, email, password);

        if (!userCredential.user.emailVerified) {
          try {
            await sendEmailVerification(userCredential.user);
          } catch (emailErr) {
            console.warn("Verification email resend limit or error", emailErr);
          }

          await signOut(auth);
          setVerificationSent(true);
          setLoading(false);
          return;
        }

        // Check for 2FA
        const stored2FA = localStorage.getItem(`webly_2fa_${userCredential.user.email}`);
        if (stored2FA) {
          const settings = JSON.parse(stored2FA);
          if (settings.enabled) {
            setShow2FA(true);
            setLoading(false);
            return;
          }
        }

        // Success callback only if verified & no 2FA (or passed)
        onSuccess();
      }

    } catch (err: any) {
      console.error(err);
      let msg = "حدث خطأ غير متوقع.";

      // Map Firebase Errors to Custom UI Messages
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        msg = "البريد الإلكتروني أو كلمة المرور غير صحيحة"; // Password or Email incorrect
      } else if (err.code === 'auth/email-already-in-use') {
        msg = "المستخدم موجود بالفعل. تسجيل الدخول؟"; // User already exists. Sign in?
      } else if (err.message === 'passwords_mismatch') {
        msg = "كلمات المرور غير متطابقة";
      } else if (err.code === 'auth/weak-password') {
        msg = "كلمة المرور ضعيفة جداً";
      } else if (err.code === 'auth/invalid-email') {
        msg = "البريد الإلكتروني غير صالح";
      } else if (err.code === 'auth/too-many-requests') {
        msg = "تم حظر الوصول لهذا الحساب مؤقتاً بسبب تكرار محاولات الدخول الفاشلة.";
      }

      setError(msg);
    } finally {
      if (!verificationSent) {
        setLoading(false);
      }
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError("يرجى إدخال البريد الإلكتروني");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      setResetEmailSent(true);
    } catch (err: any) {
      console.error(err);
      let msg = "حدث خطأ أثناء إرسال الرابط.";
      if (err.code === 'auth/user-not-found') {
        msg = "لم يتم العثور على حساب بهذا البريد الإلكتروني.";
      } else if (err.code === 'auth/invalid-email') {
        msg = "البريد الإلكتروني غير صالح.";
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    setVerificationSent(false);
    setResetEmailSent(false);
    setIsForgotPassword(false);
    setIsRegistering(false);
    setLoading(false);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex" dir="rtl">
      {/* Left Side (Visual) - Hidden on mobile */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-violet-700 to-fuchsia-800 relative overflow-hidden items-center justify-center p-12 text-white">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-fuchsia-500 rounded-full blur-[120px] opacity-30"></div>
        <div className="relative z-10 max-w-lg">
          <div className="flex items-center gap-2 font-bold text-3xl mb-8">
            <div className="w-10 h-10 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center text-white shadow-lg border border-white/20">
              <Layers size={24} />
            </div>
            FunnelAI
          </div>
          <h1 className="text-5xl font-bold leading-tight mb-6">
            {isRegistering ? "انضم إلى آلاف المسوقين الناجحين." : (isForgotPassword ? "استعادة حسابك" : "مرحباً بعودتك!")}
          </h1>
          <p className="text-xl opacity-80 font-light leading-relaxed">
            {isRegistering
              ? "ابدأ رحلتك في بناء أقماع مبيعات تحقق أرباحاً حقيقية. لا حاجة لخبرة برمجية."
              : (isForgotPassword ? "لا تقلق، سنساعدك في استعادة الوصول لحسابك في ثوانٍ." : "استكمل بناء أقماعك واطلع على تحليلاتك المباشرة.")
            }
          </p>
        </div>
      </div>

      {/* Right Side (Form) */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center p-8 md:p-16 relative">
        <button
          onClick={onBack}
          className="absolute top-8 right-8 text-gray-400 hover:text-gray-600 flex items-center gap-2 text-sm font-medium transition-colors"
        >
          <ArrowRight size={16} /> العودة للرئيسية
        </button>

        <div className="max-w-md w-full mx-auto">
          {verificationSent ? (
            // --- VERIFICATION SENT SCREEN ---
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
                <Mail size={40} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">تحقق من بريدك الإلكتروني</h2>
              <p className="text-gray-600 mb-8 leading-relaxed">
                لقد أرسلنا رسالة تحقق إلى <strong>{email}</strong>.<br />
                يرجى التحقق منها وتسجيل الدخول.
              </p>

              <button
                onClick={handleBackToLogin}
                className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3.5 rounded-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
              >
                تسجيل الدخول
              </button>
            </motion.div>
          ) : resetEmailSent ? (
            // --- PASSWORD RESET SENT SCREEN ---
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-600">
                <CheckCircle2 size={40} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">تم إرسال الرابط</h2>
              <p className="text-gray-600 mb-8 leading-relaxed">
                لقد أرسلنا رابط تغيير كلمة المرور إلى <strong>{email}</strong>.<br />
                تحقق من صندوق الوارد (أو الرسائل غير المرغوب فيها).
              </p>

              <button
                onClick={handleBackToLogin}
                className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3.5 rounded-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
              >
                العودة لتسجيل الدخول
              </button>
            </motion.div>
          ) : show2FA ? (
            // --- 2FA VERIFICATION SCREEN ---
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center max-w-sm mx-auto"
            >
              <div className="w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center mx-auto mb-6 text-violet-600">
                <CheckCircle2 size={40} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">المصادقة الثنائية</h2>
              <p className="text-gray-600 mb-8">
                أدخل الرمز من تطبيق المصادقة الخاص بك.
              </p>

              <input
                type="text"
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                className="w-full text-center text-3xl tracking-[0.5em] font-bold p-4 rounded-xl border-2 border-violet-200 focus:border-violet-600 outline-none mb-6"
                autoFocus
              />

              <button
                onClick={() => onSuccess()}
                disabled={twoFactorCode.length !== 6}
                className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3.5 rounded-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                تأكيد الدخول
              </button>
              <button
                onClick={() => { setShow2FA(false); setTwoFactorCode(''); signOut(auth); }}
                className="mt-4 text-sm text-gray-500 hover:underline"
              >
                العودة
              </button>
            </motion.div>
          ) : isForgotPassword ? (
            // --- FORGOT PASSWORD FORM ---
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="mb-8 text-center lg:text-right">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">نسيت كلمة المرور؟</h2>
                <p className="text-gray-500">أدخل بريدك الإلكتروني وسنرسل لك رابط الاستعادة.</p>
              </div>

              <AnimatePresence mode='wait'>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6 flex items-center gap-2 text-sm font-medium"
                  >
                    <AlertCircle size={18} />
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute top-3.5 right-3 text-gray-400" size={20} />
                  <input
                    type="email"
                    placeholder="البريد الإلكتروني"
                    className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3.5 rounded-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center"
                >
                  {loading ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    "إرسال رابط استعادة كلمة المرور"
                  )}
                </button>
              </form>

              <div className="mt-8 text-center">
                <button
                  onClick={() => {
                    setIsForgotPassword(false);
                    setError(null);
                  }}
                  className="text-gray-500 font-bold hover:text-gray-700 hover:underline flex items-center justify-center gap-2 mx-auto"
                >
                  <ArrowRight size={16} className="rotate-180" /> العودة لتسجيل الدخول
                </button>
              </div>
            </motion.div>
          ) : (
            // --- LOGIN / REGISTER FORM ---
            <>
              <div className="mb-8 text-center lg:text-right">
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  {isRegistering ? "إنشاء حساب جديد" : "تسجيل الدخول"}
                </h2>
                <p className="text-gray-500">
                  {isRegistering ? "أدخل بياناتك للبدء" : "تابع العمل على مشاريعك"}
                </p>
              </div>

              <AnimatePresence mode='wait'>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6 flex items-center gap-2 text-sm font-medium"
                  >
                    <AlertCircle size={18} />
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* GOOGLE SIGN IN BUTTON */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold py-3.5 rounded-lg shadow-sm transition-all hover:shadow-md flex items-center justify-center gap-3 mb-6"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                <span>المتابعة باستخدام Google</span>
              </button>

              <div className="flex items-center gap-4 mb-6">
                <div className="h-px bg-gray-200 flex-1"></div>
                <span className="text-gray-400 text-sm">أو باستخدام البريد</span>
                <div className="h-px bg-gray-200 flex-1"></div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">

                <AnimatePresence>
                  {isRegistering && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="space-y-4 overflow-hidden"
                    >
                      {/* Profile Photo Placeholder */}
                      <div className="flex justify-center lg:justify-start mb-6">
                        <div className="relative group cursor-pointer">
                          <div className="w-24 h-24 rounded-full bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 group-hover:border-violet-400 group-hover:text-violet-500 transition-colors">
                            <Camera size={32} />
                          </div>
                          <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white text-xs font-bold rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                            رفع صورة
                          </div>
                          <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                        </div>
                      </div>

                      <div className="relative">
                        <User className="absolute top-3.5 right-3 text-gray-400" size={20} />
                        <input
                          type="text"
                          placeholder="الاسم الكامل"
                          className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all"
                          value={name}
                          onChange={e => setName(e.target.value)}
                          required={isRegistering}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="relative">
                  <Mail className="absolute top-3.5 right-3 text-gray-400" size={20} />
                  <input
                    type="email"
                    placeholder="البريد الإلكتروني"
                    className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute top-3.5 right-3 text-gray-400" size={20} />
                  <input
                    type="password"
                    placeholder="كلمة المرور"
                    className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                </div>

                {!isRegistering && (
                  <div className="text-left">
                    <button
                      type="button"
                      onClick={() => { setIsForgotPassword(true); setError(null); }}
                      className="text-sm text-violet-600 hover:text-violet-800 font-medium hover:underline"
                    >
                      نسيت كلمة المرور؟
                    </button>
                  </div>
                )}

                <AnimatePresence>
                  {isRegistering && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="relative pt-4">
                        <Lock className="absolute top-7.5 right-3 text-gray-400" size={20} />
                        <input
                          type="password"
                          placeholder="تأكيد كلمة المرور"
                          className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all"
                          value={confirmPassword}
                          onChange={e => setConfirmPassword(e.target.value)}
                          required={isRegistering}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3.5 rounded-lg shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center"
                >
                  {loading ? (
                    <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    isRegistering ? "إنشاء حساب" : "دخول"
                  )}
                </button>
              </form>

              <div className="mt-8 text-center">
                <p className="text-gray-500">
                  {isRegistering ? "لديك حساب بالفعل؟" : "ليس لديك حساب؟"}{" "}
                  <button
                    onClick={() => {
                      setIsRegistering(!isRegistering);
                      setError(null);
                    }}
                    className="text-violet-600 font-bold hover:underline"
                  >
                    {isRegistering ? "تسجيل الدخول" : "انشئ حساب مجاني"}
                  </button>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
