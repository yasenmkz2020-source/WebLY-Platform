import React, { useState, useEffect } from 'react';
import { Shield, Smartphone, Key, Lock, CheckCircle, AlertTriangle, Copy, Eye, EyeOff, RefreshCw } from 'lucide-react';

export const SecuritySettings: React.FC<{ userEmail?: string }> = ({ userEmail }) => {
    const [is2FAEnabled, setIs2FAEnabled] = useState(false);
    const [step, setStep] = useState<'intro' | 'scan' | 'verify' | 'backup'>('intro');
    const [secret, setSecret] = useState('');
    const [qrUrl, setQrUrl] = useState('');
    const [verifyCode, setVerifyCode] = useState('');
    const [backupCodes, setBackupCodes] = useState<string[]>([]);

    useEffect(() => {
        // Load Status
        const stored2FA = localStorage.getItem(`webly_2fa_${userEmail}`);
        if (stored2FA) {
            setIs2FAEnabled(true);
        }
    }, [userEmail]);

    const generateSecret = () => {
        // Mock Secret Generation
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
        let result = '';
        for (let i = 0; i < 16; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    };

    const startSetup = () => {
        const newSecret = generateSecret();
        setSecret(newSecret);
        // Using a public API for QR Code visualization of the otpauth URL
        const label = `WebLY:${userEmail || 'User'}`;
        const otpauth = `otpauth://totp/${label}?secret=${newSecret}&issuer=WebLY`;
        setQrUrl(`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(otpauth)}`);
        setStep('scan');
    };

    const handleVerify = () => {
        // Mock verification - in real app, verify TOTP token
        if (verifyCode.length === 6) {
            setStep('backup');
            generateBackupCodes();
        } else {
            alert('الرمز غير صحيح. (استخدم أي 6 أرقام للعرض التوضيحي)');
        }
    };

    const generateBackupCodes = () => {
        const codes = [];
        for (let i = 0; i < 10; i++) {
            codes.push(Math.random().toString(36).substr(2, 8).toUpperCase());
        }
        setBackupCodes(codes);
    };

    const finishSetup = () => {
        localStorage.setItem(`webly_2fa_${userEmail}`, JSON.stringify({ secret, backupCodes, enabled: true }));
        setIs2FAEnabled(true);
        setStep('intro');
        alert('تم تفعيل المصادقة الثنائية بنجاح!');
    };

    const disable2FA = () => {
        if (confirm('هل أنت متأكد من تعطيل المصادقة الثنائية؟ سيقلل هذا من أمان حسابك.')) {
            localStorage.removeItem(`webly_2fa_${userEmail}`);
            setIs2FAEnabled(false);
        }
    };

    if (is2FAEnabled && step === 'intro') {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
                <div className="flex items-start justify-between">
                    <div className="flex gap-4">
                        <div className="p-3 bg-green-100 dark:bg-green-900/20 text-green-600 rounded-full h-fit">
                            <Shield size={32} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">المصادقة الثنائية (2FA) مفعلة</h3>
                            <p className="text-gray-500 mb-4 max-w-lg">حسابك محمي بطبقة أمان إضافية. سيتم طلب رمز التحقق عند تسجيل الدخول من جهاز جديد.</p>

                            <div className="flex gap-3">
                                <button onClick={() => setStep('backup')} className="text-violet-600 font-bold hover:underline text-sm">عرض رموز الاحتياط</button>
                                <span className="text-gray-300">|</span>
                                <button onClick={disable2FA} className="text-red-500 font-bold hover:underline text-sm">تعطيل 2FA</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700">
            {step === 'intro' && (
                <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                            <Smartphone className="text-violet-600" /> المصادقة ثنائية العوامل (2FA)
                        </h3>
                        <p className="text-gray-500 mb-6 leading-relaxed">
                            أضف طبقة حماية إضافية لحسابك. عند التفعيل، ستحتاج إلى إدخال رمز من تطبيق المصادقة (مثل Google Authenticator) بالإضافة إلى كلمة المرور عند تسجيل الدخول.
                        </p>
                        <button
                            onClick={startSetup}
                            className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-violet-200 dark:shadow-none transition-all flex items-center gap-2"
                        >
                            تفعيل المصادقة الثنائية
                        </button>
                    </div>
                    <div className="w-full md:w-1/3 bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 flex flex-col items-center justify-center text-center opacity-70">
                        <Shield size={64} className="text-gray-300 mb-4" />
                        <span className="text-xs text-gray-400">حسابك غير محمي حالياً</span>
                    </div>
                </div>
            )}

            {step === 'scan' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <div className="mb-6 border-b border-gray-100 dark:border-gray-700 pb-4">
                        <h3 className="text-lg font-bold mb-1">الخطوة 1: مسح الرمز</h3>
                        <p className="text-gray-500 text-sm">افتح تطبيق Google Authenticator أو Authy وامسح الرمز أدناه.</p>
                    </div>

                    <div className="flex flex-col md:flex-row gap-8 items-center">
                        <div className="bg-white p-4 rounded-xl border-2 border-dashed border-gray-300">
                            {qrUrl ? <img src={qrUrl} alt="QR Code" className="w-[180px] h-[180px]" /> : <div className="w-[180px] h-[180px] bg-gray-100 animate-pulse"></div>}
                        </div>
                        <div className="flex-1 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">مفتاح الإعداد اليدوي (Secret Key)</label>
                                <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-900 p-3 rounded-lg font-mono text-sm">
                                    <span className="flex-1 tracking-widest">{secret}</span>
                                    <button className="text-violet-600 hover:text-violet-700"><Copy size={16} /></button>
                                </div>
                            </div>
                            <button onClick={() => setStep('verify')} className="w-full bg-violet-600 text-white py-3 rounded-xl font-bold">متابعة</button>
                            <button onClick={() => setStep('intro')} className="w-full text-gray-500 font-bold text-sm">إلغاء</button>
                        </div>
                    </div>
                </div>
            )}

            {step === 'verify' && (
                <div className="max-w-md mx-auto text-center animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <div className="w-16 h-16 bg-violet-100 text-violet-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Key size={32} />
                    </div>
                    <h3 className="text-xl font-bold mb-2">أدخل رمز التحقق</h3>
                    <p className="text-gray-500 mb-6">أدخل الرمز المكون من 6 أرقام الذي يظهر في تطبيق المصادقة الخاص بك للتأكيد.</p>

                    <input
                        type="text"
                        value={verifyCode}
                        onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        className="w-full text-center text-3xl tracking-[1em] font-bold p-4 rounded-xl border-2 border-violet-200 focus:border-violet-600 focus:ring-4 focus:ring-violet-100 outline-none mb-6 font-mono"
                        placeholder="000000"
                        autoFocus
                    />

                    <button onClick={handleVerify} className="w-full bg-violet-600 hover:bg-violet-700 text-white py-3 rounded-xl font-bold mb-3 shadow-lg">تأكيد وتفعيل</button>
                    <button onClick={() => setStep('scan')} className="text-gray-500 text-sm hover:underline">العودة للخلف</button>
                </div>
            )}

            {step === 'backup' && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <div className="flex items-center gap-3 mb-6 bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-xl text-yellow-800 dark:text-yellow-200 border border-yellow-100 dark:border-yellow-800">
                        <AlertTriangle className="shrink-0" />
                        <p className="text-sm font-bold">هام جداً: احفظ هذه الرموز في مكان آمن. يمكنك استخدامها لاستعادة الدخول لحسابك إذا فقدت هاتفك.</p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
                        {backupCodes.map((code, idx) => (
                            <div key={idx} className="bg-gray-100 dark:bg-gray-900 p-2 text-center rounded text-sm font-mono font-bold text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800 select-all">
                                {code}
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-end gap-4">
                        <button onClick={finishSetup} className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg">
                            <CheckCircle size={20} /> تم الحفظ، إنهاء
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
