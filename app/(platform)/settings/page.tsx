"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Globe, CreditCard, Plus, CheckCircle, ArrowLeft, Copy, Trash2, Clock, AlertCircle, Wallet, X, Upload, Camera, Shield, Truck, Coins, BadgeDollarSign, Building2, Bell, Mail, Send, Users } from 'lucide-react';
import Cropper from 'react-easy-crop';
import { createBrowserClient } from '@supabase/ssr';
import { toast } from 'sonner';
import { getCroppedImg } from '@/lib/canvasUtils';
import { updateUserProfile, updatePassword, updatePaymentMethods, addShippingZone, deleteShippingZone, updateNotifications } from '@/actions/user-actions';
import { submitUpgradeRequest } from '@/actions/upgrade-actions';
import PricingSection from '@/components/landing/PricingSection';

// --- Components ---

const ToggleSwitch = ({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) => (
    <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-600 ${checked ? 'bg-purple-600' : 'bg-slate-200'}`}
    >
        <span
            className={`${checked ? '-translate-x-6' : '-translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
        />
    </button>
);

const CopyButton = ({ text }: { text: string }) => {
    const [copied, setCopied] = useState(false);
    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    return (
        <button onClick={handleCopy} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-purple-600 transition-colors" title="نسخ">
            {copied ? <CheckCircle size={16} className="text-green-500" /> : <Copy size={16} />}
        </button>
    );
};

export default function SettingsPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('profile');
    const [isDomainModalOpen, setIsDomainModalOpen] = useState(false);

    // We use createBrowserClient for client-side fetches
    const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // -- User Data State --
    const [userId, setUserId] = useState<string>('');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [subscriptionTier, setSubscriptionTier] = useState('free');

    // -- Avatar State --
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [isCropModalOpen, setIsCropModalOpen] = useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    // -- Payment Settings State --
    const [codEnabled, setCodEnabled] = useState(false);
    const [codFee, setCodFee] = useState(0);
    const [bankEnabled, setBankEnabled] = useState(false);
    const [bankName, setBankName] = useState('');
    const [accountNumber, setAccountNumber] = useState('');
    const [iban, setIban] = useState('');
    const [accountName, setAccountName] = useState('');
    const [paymentInstructions, setPaymentInstructions] = useState('');

    // -- Shipping Settings State --
    const [shippingZones, setShippingZones] = useState<any[]>([]);
    const [newZoneName, setNewZoneName] = useState('');
    const [newZonePrice, setNewZonePrice] = useState('');
    const [isAddingZone, setIsAddingZone] = useState(false);

    // -- Notifications State --
    const [notifyLeads, setNotifyLeads] = useState(true);
    const [notifySales, setNotifySales] = useState(true);

    // -- Upgrade Request State --
    const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
    const [selectedUpgradePlan, setSelectedUpgradePlan] = useState<any>(null);
    const [isSubmittingUpgrade, setIsSubmittingUpgrade] = useState(false);

    React.useEffect(() => {
        const fetchUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                setUserId(user.id);
                setEmail(user.email || '');

                // Fetch profile (Select * to ensure we get the plan column, whatever it's named)
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', user.id)
                    .single();

                if (profile) {
                    if (profile.avatar_url) setAvatarUrl(profile.avatar_url);
                    if (profile.full_name) setFullName(profile.full_name);

                    // robust plan check
                    const plan = profile.subscription_tier || profile.plan || profile.subscription_plan || 'free';
                    setSubscriptionTier(plan);

                    // Parse Payment Methods
                    const pm = profile.payment_methods as any;
                    if (pm) {
                        if (pm.cod) {
                            setCodEnabled(pm.cod.enabled || false);
                            setCodFee(pm.cod.fee || 0);
                        }
                        if (pm.bank) {
                            setBankEnabled(pm.bank.enabled || false);
                            setBankName(pm.bank.bankName || '');
                            setAccountNumber(pm.bank.accountNumber || '');
                            setIban(pm.bank.iban || '');
                            setAccountName(pm.bank.accountName || '');
                            setPaymentInstructions(pm.bank.instructions || '');
                        }
                    }

                    // Parse Notifications
                    const notif = profile.notification_preferences as any;
                    if (notif) {
                        // Default to true if undefined
                        setNotifyLeads(notif.notify_leads ?? true);
                        setNotifySales(notif.notify_sales ?? true);
                    }
                }

                // Fetch Shipping Zones
                const { data: zones } = await supabase.from('shipping_zones').select('*').eq('user_id', user.id);
                if (zones) setShippingZones(zones);
            }
        }
        fetchUser();
    }, []);

    // --- Handlers ---

    const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];
            if (file.size > 5 * 1024 * 1024) {
                toast.error('حجم الصورة يجب أن يكون أقل من 5 ميجابايت');
                return;
            }
            const reader = new FileReader();
            reader.addEventListener('load', () => {
                setImageSrc(reader.result?.toString() || '');
                setIsCropModalOpen(true);
            });
            reader.readAsDataURL(file);
        }
    };

    const handleCropComplete = (croppedArea: any, croppedAreaPixels: any) => {
        setCroppedAreaPixels(croppedAreaPixels);
    };

    const handleCropAndSave = async () => {
        if (!imageSrc || !croppedAreaPixels || !userId) return;
        const loadingToast = toast.loading('جاري رفع الصورة...');
        try {
            const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
            if (!croppedBlob) throw new Error('فشل قص الصورة');

            const fileName = `avatars/${userId}/${Date.now()}.jpg`;
            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(fileName, croppedBlob, { contentType: 'image/jpeg', upsert: true });

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
            const { error: updateError } = await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', userId);
            if (updateError) throw updateError;

            setAvatarUrl(publicUrl);
            setIsCropModalOpen(false);
            toast.dismiss(loadingToast);
            toast.success('تم تحديث الصورة الشخصية بنجاح');
            router.refresh();

        } catch (error: any) {
            toast.dismiss(loadingToast);
            console.error('Upload Error:', error);
            toast.error(error.message || 'حدث خطأ أثناء رفع الصورة');
        }
    };

    const handleSaveProfile = async (formData: FormData) => {
        const result = await updateUserProfile(formData);
        if (result.error) toast.error(result.error);
        else toast.success('تم تحديث البيانات بنجاح');
    };

    const handleUpdatePassword = async (formData: FormData) => {
        const result = await updatePassword(formData);
        if (result.error) toast.error(result.error);
        else {
            toast.success('تم تغيير كلمة المرور بنجاح');
        }
    };

    const handleSavePaymentMethods = async () => {
        const data = {
            cod: { enabled: codEnabled, fee: codFee },
            bank: {
                enabled: bankEnabled,
                bankName,
                accountNumber,
                iban,
                accountName,
                instructions: paymentInstructions
            }
        };
        const result = await updatePaymentMethods(data);
        if (result.error) toast.error(result.error);
        else toast.success('تم حفظ إعدادات الدفع بنجاح');
    };

    const handleAddZone = async (formData: FormData) => {
        setIsAddingZone(true);
        const result = await addShippingZone(null, formData);
        setIsAddingZone(false);

        if (result.error) {
            toast.error(result.error);
        } else {
            toast.success(result.message);
            setNewZoneName('');
            setNewZonePrice('');
            // Refresh list
            const { data: zones } = await supabase.from('shipping_zones').select('*').eq('user_id', userId);
            if (zones) setShippingZones(zones);
        }
    };

    const handleDeleteZone = async (id: string) => {
        if (!confirm('هل أنت متأكد من حذف هذه المنطقة؟')) return;
        const result = await deleteShippingZone(id);
        if (result.error) toast.error(result.error);
        else {
            toast.success('تم حذف المنطقة');
            setShippingZones(prev => prev.filter(z => z.id !== id));
        }
    };

    const handleSaveNotifications = async () => {
        const prefs = {
            notify_leads: notifyLeads,
            notify_sales: notifySales
        };
        const result = await updateNotifications(prefs);
        if (result.error) toast.error(result.error);
        else toast.success('تم حفظ تفضيلات الإشعارات');
    };

    const handleUpgradeSubmit = async (formData: FormData) => {
        setIsSubmittingUpgrade(true);
        const result = await submitUpgradeRequest(formData);
        setIsSubmittingUpgrade(false);

        if (result.error) {
            toast.error(result.error);
        } else {
            toast.success('تم استلام طلبك! سنتواصل معك قريباً');
            setIsUpgradeModalOpen(false);
        }
    };

    const getPlanName = (tier: string) => {
        const map: Record<string, string> = {
            'free': 'مجاني',
            'solo': 'مُستقل (Solo)',
            'business': 'أعمال (Business)',
            'vip': 'كبار الشخصيات (VIP)',
            'vip+': 'VIP+',
            'vip_plus': 'VIP+'
        };
        return map[tier.toLowerCase()] || tier.toUpperCase();
    };

    // Domain State
    const [domainStep, setDomainStep] = useState(1);
    const [domainName, setDomainName] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);
    const mockDomains = [
        { id: 1, name: 'store.webly.ly', status: 'verified' },
        { id: 2, name: 'new-shop.com', status: 'pending' },
        { id: 3, name: 'failed-domain.net', status: 'failed' },
    ];
    const handleDomainNext = () => { if (domainName) setDomainStep(2); };
    const handleDomainVerify = () => {
        setIsVerifying(true);
        setTimeout(() => {
            setIsVerifying(false); setIsDomainModalOpen(false); setDomainStep(1); setDomainName('');
        }, 1500);
    };
    const getHostName = (domain: string) => {
        const parts = domain.split('.');
        return parts.length > 2 ? parts[0] : '@';
    };

    // Tabs Definition
    const tabs = [
        { id: 'profile', label: 'الملف الشخصي', icon: User },
        { id: 'security', label: 'الأمان', icon: Shield },
        { id: 'payment_methods', label: 'طرق الدفع', icon: Wallet },
        { id: 'shipping', label: 'الشحن والتوصيل', icon: Truck },
        { id: 'billing', label: 'خطط الاشتراك', icon: CreditCard },
        { id: 'domains', label: 'النطاقات', icon: Globe },
        { id: 'notifications', label: 'الإشعارات', icon: Bell },
    ];

    return (
        <div className="max-w-5xl mx-auto rtl text-right" dir="rtl">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800 mb-2">إعدادات الحساب</h1>
                <p className="text-slate-500">قم بإدارة ملفك الشخصي، النطاقات، الدفع، والأمان.</p>
            </div>

            {/* Tabs List */}
            <div className="flex gap-2 border-b border-slate-200 mb-8 overflow-x-auto pb-1 no-scrollbar">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-3 rounded-t-lg transition-all border-b-2 whitespace-nowrap ${activeTab === tab.id
                            ? 'border-purple-600 text-purple-600 bg-purple-50/50 font-bold'
                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50 font-medium'
                            }`}
                    >
                        <tab.icon size={18} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 min-h-[400px]">

                {/* PROFILE TAB */}
                {activeTab === 'profile' && (
                    <div className="max-w-xl space-y-8 animate-in fade-in duration-300">
                        {/* Avatar Section */}
                        <div className="flex items-center gap-6">
                            <div
                                className="relative w-24 h-24 rounded-full bg-purple-100 flex items-center justify-center text-3xl font-bold border-4 border-white shadow-md cursor-pointer group overflow-hidden"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                {avatarUrl ? (
                                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-purple-600">YA</span>
                                )}
                                <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Camera className="text-white drop-shadow-md" size={24} />
                                </div>
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800 text-lg">صورة الملف الشخصي</h3>
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="text-sm font-bold text-purple-600 hover:text-purple-700 hover:underline mt-1 flex items-center gap-1"
                                >
                                    <Upload size={14} />
                                    تغيير الصورة
                                </button>
                                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={onFileChange} />
                            </div>
                        </div>

                        {/* Text Details Form */}
                        <form action={handleSaveProfile} className="space-y-4">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">الاسم الكامل</label>
                                    <input
                                        name="fullName"
                                        type="text"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700 mb-1">البريد الإلكتروني</label>
                                    <input
                                        type="email"
                                        value={email}
                                        readOnly
                                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed"
                                        disabled
                                    />
                                </div>
                            </div>
                            <button type="submit" className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-md hover:shadow-lg">
                                حفظ التغييرات
                            </button>
                        </form>
                    </div>
                )}

                {/* SECURITY TAB */}
                {activeTab === 'security' && (
                    <div className="max-w-xl space-y-6 animate-in fade-in duration-300">
                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <Shield className="text-purple-600" size={20} />
                                تغيير كلمة المرور
                            </h3>
                            <p className="text-sm text-slate-500 mt-1">قم بتحديث كلمة المرور الخاصة بك للحفاظ على أمان حسابك.</p>
                        </div>
                        <form action={handleUpdatePassword} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">كلمة المرور الجديدة</label>
                                <input
                                    name="password"
                                    type="password"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none transition-all"
                                    placeholder="••••••••"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">تأكيد كلمة المرور</label>
                                <input
                                    name="confirmPassword"
                                    type="password"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none transition-all"
                                    placeholder="••••••••"
                                />
                            </div>
                            <button type="submit" className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-md">
                                تحديث كلمة المرور
                            </button>
                        </form>
                    </div>
                )}

                {/* PAYMENT METHODS TAB */}
                {activeTab === 'payment_methods' && (
                    <div className="max-w-2xl space-y-8 animate-in fade-in duration-300">

                        {/* A. Cash on Delivery */}
                        <div className="bg-white border boundary-slate-200 rounded-xl p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-green-100 text-green-600 rounded-lg">
                                        <BadgeDollarSign size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800">الدفع عند الاستلام (COD)</h3>
                                        <p className="text-xs text-slate-500">تفعيل خيار الدفع النقدي عند التوصيل.</p>
                                    </div>
                                </div>
                                <ToggleSwitch checked={codEnabled} onChange={setCodEnabled} />
                            </div>
                            {codEnabled && (
                                <div className="mt-4 pt-4 border-t border-slate-100">
                                    <label className="block text-sm font-bold text-slate-700 mb-1">رسوم إضافية (اختياري)</label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            value={codFee}
                                            onChange={(e) => setCodFee(Number(e.target.value))}
                                            className="w-full px-4 py-2 pl-12 rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none"
                                        />
                                        <span className="absolute left-4 top-2 text-slate-400 font-bold text-sm">د.ل</span>
                                    </div>
                                    <p className="text-xs text-slate-400 mt-1">سيتم إضافة هذا المبلغ إلى مجموع الطلب عند اختيار هذه الوسيلة.</p>
                                </div>
                            )}
                        </div>

                        {/* B. Bank Transfer */}
                        <div className="bg-white border boundary-slate-200 rounded-xl p-6 shadow-sm">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                        <Building2 size={24} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-800">التحويل المصرفي</h3>
                                        <p className="text-xs text-slate-500">عرض بيانات حسابك البنكي للعملاء.</p>
                                    </div>
                                </div>
                                <ToggleSwitch checked={bankEnabled} onChange={setBankEnabled} />
                            </div>

                            {bankEnabled && (
                                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-slate-700 mb-1">اسم المصرف</label>
                                        <input type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none" placeholder="مثال: مصرف الأمان" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">اسم صاحب الحساب</label>
                                        <input type="text" value={accountName} onChange={(e) => setAccountName(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">رقم الحساب</label>
                                        <input type="text" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none dir-ltr" style={{ direction: 'ltr' }} />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-slate-700 mb-1">IBAN</label>
                                        <input type="text" value={iban} onChange={(e) => setIban(e.target.value)} className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none dir-ltr" style={{ direction: 'ltr' }} placeholder="LY..." />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-bold text-slate-700 mb-1">تعليمات الدفع</label>
                                        <textarea
                                            value={paymentInstructions}
                                            onChange={(e) => setPaymentInstructions(e.target.value)}
                                            rows={3}
                                            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none"
                                            placeholder="أضف أي ملاحظات إضافية للعميل هنا..."
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="pt-4 flex justify-end">
                            <button onClick={handleSavePaymentMethods} className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-md">
                                حفظ إعدادات الدفع
                            </button>
                        </div>
                    </div>
                )}

                {/* SHIPPING TAB */}
                {activeTab === 'shipping' && (
                    <div className="max-w-2xl space-y-6 animate-in fade-in duration-300">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">مناطق التوصيل</h3>
                                <p className="text-sm text-slate-500">أضف المناطق التي تقوم بالتوصيل إليها وأسعار التوصيل.</p>
                            </div>
                        </div>

                        <form action={handleAddZone} className="flex gap-4 items-end bg-slate-50 p-4 rounded-xl border border-slate-200">
                            <div className="flex-1">
                                <label className="block text-sm font-bold text-slate-700 mb-1">المنطقة / المدينة</label>
                                <input
                                    name="name"
                                    type="text"
                                    value={newZoneName}
                                    onChange={(e) => setNewZoneName(e.target.value)}
                                    placeholder="مثال: طرابلس - وسط البلاد"
                                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none"
                                    required
                                />
                            </div>
                            <div className="w-32">
                                <label className="block text-sm font-bold text-slate-700 mb-1">السعر (د.ل)</label>
                                <input
                                    name="price"
                                    type="number"
                                    value={newZonePrice}
                                    onChange={(e) => setNewZonePrice(e.target.value)}
                                    placeholder="0"
                                    className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none"
                                    required
                                />
                            </div>
                            <button type="submit" disabled={isAddingZone} className="px-6 py-2.5 bg-purple-600 text-white rounded-lg font-bold hover:bg-purple-700 transition-all flex items-center justify-center gap-2">
                                <Plus size={18} />
                                إضافة
                            </button>
                        </form>

                        <div className="bg-white border boundary-slate-200 rounded-xl overflow-hidden shadow-sm">
                            {shippingZones.length === 0 ? (
                                <div className="p-8 text-center text-slate-400">
                                    <p>لا توجد مناطق توصيل مضافة بعد.</p>
                                </div>
                            ) : (
                                <table className="w-full text-right">
                                    <thead className="bg-slate-50 text-slate-500 text-sm">
                                        <tr>
                                            <th className="p-4 font-bold">اسم المنطقة</th>
                                            <th className="p-4 font-bold">سعر التوصيل</th>
                                            <th className="p-4 font-bold w-20"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {shippingZones.map((zone) => (
                                            <tr key={zone.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="p-4 font-bold text-slate-700">{zone.name}</td>
                                                <td className="p-4 font-mono font-bold text-purple-600">{zone.price} د.ل</td>
                                                <td className="p-4 text-center">
                                                    <button
                                                        onClick={() => handleDeleteZone(zone.id)}
                                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                )}

                {/* BILLING TAB */}
                {activeTab === 'billing' && (
                    <div className="space-y-8 animate-in fade-in duration-300">
                        <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100 flex justify-between items-center mb-8">
                            <div>
                                <span className="text-xs font-bold text-purple-600 uppercase tracking-widest">خطتك الحالية</span>
                                <h3 className="text-2xl font-bold text-slate-800 mt-1 uppercase">{getPlanName(subscriptionTier)}</h3>
                                <p className="text-slate-500 text-sm mt-1">لديك حق الوصول إلى مميزات هذه الخطة.</p>
                            </div>
                            <button onClick={() => { setSelectedUpgradePlan({ name: 'Pro Plan' }); setIsUpgradeModalOpen(true); }} className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 shadow-lg shadow-purple-200 transition-all transform hover:scale-105">
                                ترقية الخطة
                            </button>
                        </div>

                        {/* Pricing Cards Rendered Here */}
                        <div className="-mx-4">
                            <PricingSection
                                currentTier={subscriptionTier}
                                onPlanSelect={(plan) => {
                                    setSelectedUpgradePlan(plan);
                                    setIsUpgradeModalOpen(true);
                                }}
                            />
                        </div>
                    </div>
                )}

                {/* DOMAINS TAB */}
                {activeTab === 'domains' && (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="font-bold text-slate-800">النطاقات المربوطة</h3>
                                <p className="text-sm text-slate-500">استخدم نطاقاتك الخاصة لتعزيز علامتك التجارية.</p>
                            </div>
                            <button
                                onClick={() => { setIsDomainModalOpen(true); setDomainStep(1); }}
                                className="flex items-center gap-2 text-purple-600 font-bold hover:bg-purple-50 px-4 py-2 rounded-lg transition-all"
                            >
                                <Plus size={18} />
                                <span>ربط نطاق جديد</span>
                            </button>
                        </div>
                        <div className="space-y-3">
                            {mockDomains.map((domain) => (
                                <div key={domain.id} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-lg group hover:bg-slate-50 transition-all">
                                    <div className="flex items-center gap-3">
                                        {domain.status === 'verified' && (
                                            <div className="flex items-center gap-1.5 bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">
                                                <CheckCircle size={14} /> <span>نشط</span>
                                            </div>
                                        )}
                                        {domain.status === 'pending' && (
                                            <div className="flex items-center gap-1.5 bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-bold">
                                                <Clock size={14} /> <span>قيد التحقق</span>
                                            </div>
                                        )}
                                        {domain.status === 'failed' && (
                                            <div className="flex items-center gap-1.5 bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold">
                                                <AlertCircle size={14} /> <span>فشل</span>
                                            </div>
                                        )}
                                        <span className="font-bold text-slate-700 text-sm">{domain.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => confirm('Delete?')} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* NOTIFICATIONS TAB */}
                {activeTab === 'notifications' && (
                    <div className="max-w-2xl space-y-8 animate-in fade-in duration-300">
                        <div className="bg-white border boundary-slate-200 rounded-xl p-6 shadow-sm">
                            <h3 className="font-bold text-lg text-slate-800 mb-6">تفضيلات الإشعارات</h3>

                            <div className="space-y-6">
                                {/* Lead Alerts */}
                                <div className="flex items-center justify-between pb-6 border-b border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                                            <Users size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-800">تنبيهات العملاء المحتملين</h3>
                                            <p className="text-xs text-slate-500">Receive an email when someone fills out a form on your funnel.</p>
                                        </div>
                                    </div>
                                    <ToggleSwitch checked={notifyLeads} onChange={setNotifyLeads} />
                                </div>

                                {/* Sale Alerts */}
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
                                            <BadgeDollarSign size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-800">تنبيهات المبيعات الجديدة</h3>
                                            <p className="text-xs text-slate-500">Receive an email when a new order is placed via Cash on Delivery.</p>
                                        </div>
                                    </div>
                                    <ToggleSwitch checked={notifySales} onChange={setNotifySales} />
                                </div>
                            </div>

                            <div className="mt-8 flex justify-end">
                                <button onClick={handleSaveNotifications} className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-md">
                                    حفظ التغييرات
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>

            {/* DOMAIN MODAL (Keep as is) */}
            {isDomainModalOpen && (
                <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-8 max-w-lg w-full shadow-2xl animate-in fade-in zoom-in duration-200 text-right">
                        {/* Header */}
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center"><Globe size={24} /></div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">{domainStep === 1 ? 'إضافة نطاق مخصص' : 'إعداد سجلات DNS'}</h3>
                                <p className="text-slate-500 text-sm">{domainStep === 1 ? 'أدخل اسم النطاق' : 'قم بإضافة السجل التالي'}</p>
                            </div>
                        </div>
                        {/* Step 1 */}
                        {domainStep === 1 && (
                            <div className="space-y-6">
                                <input type="text" placeholder="mydomain.com" value={domainName} onChange={(e) => setDomainName(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none text-left" dir="ltr" autoFocus />
                                <div className="flex gap-3">
                                    <button onClick={handleDomainNext} disabled={!domainName} className="flex-1 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all flex items-center justify-center gap-2">التالي <ArrowLeft size={18} /></button>
                                    <button onClick={() => setIsDomainModalOpen(false)} className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200">إلغاء</button>
                                </div>
                            </div>
                        )}
                        {/* Step 2 */}
                        {domainStep === 2 && (
                            <div className="space-y-6">
                                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="font-bold">CNAME</span>
                                        <span className="font-mono">{getHostName(domainName)}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="font-bold">Value</span>
                                        <span className="font-mono text-purple-600">proxy.webly.ly</span>
                                        <CopyButton text="proxy.webly.ly" />
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <button onClick={handleDomainVerify} disabled={isVerifying} className="flex-1 py-3 bg-purple-600 text-white rounded-xl font-bold flex justify-center items-center gap-2">
                                        {isVerifying ? 'جاري التحقق...' : <>تحقق من الاتصال <CheckCircle size={18} /></>}
                                    </button>
                                    <button onClick={() => setDomainStep(1)} className="px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold">السابق</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* UPGRADE MODAL */}
            {isUpgradeModalOpen && (
                <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 rtl" dir="rtl">
                    <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">طلب ترقية الحساب</h3>
                                <p className="text-sm text-slate-500">الترقية إلى خطة: <span className="font-bold text-purple-600">{selectedUpgradePlan?.name}</span></p>
                            </div>
                            <button onClick={() => setIsUpgradeModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form action={handleUpgradeSubmit} className="p-6 space-y-4">
                            <input type="hidden" name="planName" value={selectedUpgradePlan?.name || ''} />

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">رقم الهاتف (اختياري)</label>
                                <input
                                    name="phone"
                                    type="tel"
                                    placeholder="091 234 5678"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">ملاحظات إضافية</label>
                                <textarea
                                    name="notes"
                                    rows={3}
                                    placeholder="أي تفاصيل إضافية تود إخبارنا بها..."
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-purple-600 outline-none transition-all"
                                />
                            </div>

                            <div className="pt-2">
                                <button
                                    type="submit"
                                    disabled={isSubmittingUpgrade}
                                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-lg shadow-purple-200 transition-all flex items-center justify-center gap-2"
                                >
                                    {isSubmittingUpgrade ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-b-white rounded-full animate-spin" />
                                            جاري الإرسال...
                                        </>
                                    ) : (
                                        <>
                                            إرسال الطلب
                                            <Send size={18} />
                                        </>
                                    )}
                                </button>
                                <p className="text-center text-xs text-slate-400 mt-3">سنتواصل معاك في أقرب وقت لإتمام عملية الترقية.</p>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* CROP MODAL */}
            {isCropModalOpen && imageSrc && (
                <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 rtl" dir="rtl">
                    <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
                            <h3 className="font-bold text-slate-800">تعديل الصورة الشخصية</h3>
                            <button onClick={() => setIsCropModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
                        </div>
                        <div className="relative h-80 w-full bg-slate-900">
                            <Cropper image={imageSrc} crop={crop} zoom={zoom} aspect={1} onCropChange={setCrop} onCropComplete={handleCropComplete} onZoomChange={setZoom} />
                        </div>
                        <div className="p-6">
                            <div className="flex items-center gap-4 mb-6">
                                <span className="text-sm font-bold text-slate-500">التقريب:</span>
                                <input type="range" value={zoom} min={1} max={3} step={0.1} onChange={(e) => setZoom(Number(e.target.value))} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600" />
                            </div>
                            <div className="flex gap-3">
                                <button onClick={handleCropAndSave} className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-xl shadow-lg">قص وحفظ</button>
                                <button onClick={() => setIsCropModalOpen(false)} className="px-6 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 rounded-xl">إلغاء</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
