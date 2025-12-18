import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, Upload, Save, User, Mail, Shield, Trash2, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ProfileSettingsProps {
    currentAvatar?: string;
    userEmail?: string;
    onUpdateAvatar: (url: string) => void;
}

export const ProfileSettings: React.FC<ProfileSettingsProps> = ({ currentAvatar, userEmail, onUpdateAvatar }) => {
    const [avatar, setAvatar] = useState<string>(currentAvatar || '');
    const [isCropModalOpen, setIsCropModalOpen] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    // Canvas & Crop State
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const imageRef = useRef<HTMLImageElement | null>(null);

    // 1. Handle File Select
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        setErrorMsg(null);
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0];

            // Validate Type
            if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
                setErrorMsg('نوع الملف غير مدعوم. يرجى اختيار JPG, PNG أو WEBP.');
                return;
            }

            // Validate Size (5MB)
            if (file.size > 5 * 1024 * 1024) {
                setErrorMsg('حجم الملف كبير جداً. الحد الأقصى 5 ميجابايت.');
                return;
            }

            const reader = new FileReader();
            reader.onload = () => {
                setSelectedImage(reader.result as string);
                setIsCropModalOpen(true);
            };
            reader.readAsDataURL(file);
        }
    };

    // 2. Draw Image on Canvas for Chopping
    useEffect(() => {
        if (isCropModalOpen && selectedImage) {
            const img = new Image();
            img.src = selectedImage;
            img.onload = () => {
                imageRef.current = img;

                // Smart Fit: Calculate scale to fit image INSIDE 300x300 canvas
                const canvasSize = 300;
                const scaleX = canvasSize / img.width;
                const scaleY = canvasSize / img.height;
                // Use Math.min to ensure whole image is visible (contain)
                // Use Math.max if we wanted to cover (fill)
                const newScale = Math.min(scaleX, scaleY);

                setScale(newScale);
                setPosition({ x: 0, y: 0 });
                drawImage(newScale, { x: 0, y: 0 });
            };
        }
    }, [isCropModalOpen, selectedImage]);

    useEffect(() => {
        if (imageRef.current) {
            drawImage(scale, position);
        }
    }, [scale, position]);

    const drawImage = (currentScale: number, currentPos: { x: number, y: number }) => {
        const canvas = canvasRef.current;
        if (!canvas || !imageRef.current) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Background (Dark)
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Save context
        ctx.save();

        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        ctx.translate(centerX + currentPos.x, centerY + currentPos.y);
        ctx.scale(currentScale, currentScale);
        ctx.drawImage(imageRef.current, -imageRef.current.width / 2, -imageRef.current.height / 2);

        ctx.restore();
    };

    // 3. Pan Logic
    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isDragging) {
            setPosition({
                x: e.clientX - dragStart.x,
                y: e.clientY - dragStart.y
            });
        }
    };

    const handleMouseUp = () => setIsDragging(false);

    // 4. Save / Upload
    const handleSaveCrop = async () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        setIsLoading(true);
        setErrorMsg(null);

        // Convert canvas to blob/dataURL
        // Use 1.0 quality for best result
        const croppedDataUrl = canvas.toDataURL('image/jpeg', 1.0);

        try {
            // Upload to server
            console.log('Attemping upload to:', '/api/user/upload-avatar');
            // Ensure we are sending JSON Content-Type
            const res = await fetch('/api/user/upload-avatar', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // 'Authorization': `Bearer ${token}` // If auth was implemented
                },
                body: JSON.stringify({ image: croppedDataUrl })
            });

            // Check if response is JSON
            const contentType = res.headers.get("content-type");
            if (!contentType || !contentType.includes("application/json")) {
                // If not JSON, it might be an HTML error page (404/500)
                const text = await res.text();
                throw new Error(`Server Error (${res.status}): ${text.slice(0, 100)}`);
            }

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'فشل رفع الصورة');
            }

            if (data.success) {
                setAvatar(data.url);
                onUpdateAvatar(data.url);
                setSuccessMsg('تم تحديث الصورة بنجاح');
                setTimeout(() => setSuccessMsg(null), 3000);
                setIsCropModalOpen(false);
            }
        } catch (error: any) {
            console.error(error);
            setErrorMsg(error.message || 'حدث خطأ أثناء رفع الصورة');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteAvatar = () => {
        if (confirm('هل أنت متأكد من حذف الصورة؟')) {
            setAvatar('');
            onUpdateAvatar('');
            setSelectedImage(null);
        }
    }

    return (
        <div className="max-w-4xl mx-auto py-10 px-4" dir="rtl">
            <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-8">إعدادات الحساب</h2>

            {/* Global Alerts */}
            <AnimatePresence>
                {errorMsg && !isCropModalOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="mb-6 bg-red-50 text-red-600 p-4 rounded-xl flex items-center gap-2 border border-red-100"
                    >
                        <X size={20} /> {errorMsg}
                    </motion.div>
                )}
                {successMsg && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="mb-6 bg-green-50 text-green-600 p-4 rounded-xl flex items-center gap-2 border border-green-100"
                    >
                        <Check size={20} /> {successMsg}
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="p-8 border-b border-gray-100 dark:border-gray-700">
                    <h3 className="text-xl font-bold mb-6">صورة العلامة التجارية</h3>

                    <div className="flex flex-col md:flex-row items-center gap-8">
                        {/* Avatar Preview */}
                        <div className="relative group">
                            <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white dark:border-gray-700 shadow-lg bg-violet-100 flex items-center justify-center">
                                {avatar ? (
                                    <img src={avatar} alt="Profile" className="w-full h-full object-cover" />
                                ) : (
                                    <User size={48} className="text-violet-300" />
                                )}
                            </div>

                            {/* Overlay Actions */}
                            <label className="absolute bottom-0 right-0 p-2 bg-violet-600 text-white rounded-full cursor-pointer hover:bg-violet-700 transition-colors shadow-lg">
                                <Camera size={18} />
                                <input type="file" className="hidden" accept="image/*" onChange={handleFileSelect} />
                            </label>
                        </div>

                        <div className="flex-1 text-center md:text-right space-y-3">
                            <div>
                                <h4 className="font-bold text-lg">{userEmail || 'اسم المستخدم'}</h4>
                                <p className="text-gray-500 text-sm">يتم عرض هذه الصورة في ملفك الشخصي وعبر مشاريعك.</p>
                            </div>

                            <div className="flex gap-3 justify-center md:justify-start">
                                <label className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 cursor-pointer text-sm font-medium transition-colors dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:hover:bg-gray-600">
                                    تغيير الصورة
                                    <input type="file" className="hidden" accept="image/*" onChange={handleFileSelect} />
                                </label>
                                {avatar && (
                                    <button onClick={handleDeleteAvatar} className="px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 text-sm font-medium transition-colors border border-transparent">
                                        حذف
                                    </button>
                                )}
                            </div>
                            <p className="text-xs text-gray-400">JPG, GIF or PNG. Max size of 5MB.</p>
                        </div>
                    </div>
                </div>

                {/* Other Profile Fields (Mock) */}
                <div className="p-8 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-300">
                                <User size={16} /> الاسم الكامل
                            </label>
                            <input type="text" defaultValue="ياسين" className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 focus:ring-2 focus:ring-violet-500 outline-none" />
                        </div>
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-700 dark:text-gray-300">
                                <Mail size={16} /> البريد الإلكتروني
                            </label>
                            <input type="email" defaultValue={userEmail || "user@example.com"} className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-900 focus:ring-2 focus:ring-violet-500 outline-none" disabled />
                        </div>
                    </div>

                    {/* Onboarding Reset */}
                    <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                        <h4 className="font-bold text-sm mb-2 text-gray-900 dark:text-white">جولة التعريف</h4>
                        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-700">
                            <p className="text-sm text-gray-500">مشاهدة جولة التعريف بالمنصة مرة أخرى.</p>
                            <button
                                onClick={() => window.dispatchEvent(new CustomEvent('webly:start-onboarding'))}
                                className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg text-sm font-bold hover:bg-violet-50 dark:hover:bg-gray-700 text-violet-600 dark:text-violet-400 transition-colors"
                            >
                                بدء الجولة
                            </button>
                        </div>
                    </div>
                </div>

                <div className="p-6 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-700 flex justify-end">
                    <button className="px-8 py-3 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-700 flex items-center gap-2 shadow-lg shadow-violet-200 dark:shadow-none">
                        <Save size={18} /> حفظ التغييرات
                    </button>
                </div>
            </div>

            {/* CROP MODAL */}
            <AnimatePresence>
                {isCropModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
                        onClick={() => setIsCropModalOpen(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
                                <h3 className="font-bold text-lg">تعديل الصورة</h3>
                                <button onClick={() => setIsCropModalOpen(false)} className="p-1 hover:bg-gray-100 rounded-full"><X size={20} /></button>
                            </div>

                            <div className="relative p-6 bg-gray-900 flex items-center justify-center overflow-hidden h-[400px]">
                                {/* Canvas */}
                                <canvas
                                    ref={canvasRef}
                                    width={300}
                                    height={300}
                                    className={`bg-black cursor-move rounded-lg ${isDragging ? 'cursor-grabbing' : ''}`}
                                    onMouseDown={handleMouseDown}
                                    onMouseMove={handleMouseMove}
                                    onMouseUp={handleMouseUp}
                                    onMouseLeave={handleMouseUp}
                                />

                                {/* Overlay circle for visual guide */}
                                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                                    <div className="w-[300px] h-[300px] rounded-full border-2 border-white/50 shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]"></div>
                                </div>
                            </div>

                            <div className="p-6 space-y-4">
                                {errorMsg && (
                                    <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm flex items-center gap-2">
                                        <X size={16} /> {errorMsg}
                                    </div>
                                )}
                                <div>
                                    <label className="text-xs font-bold text-gray-500 mb-2 block">Zoom</label>
                                    <input
                                        type="range"
                                        min="0.5"
                                        max="3"
                                        step="0.1"
                                        value={scale}
                                        onChange={(e) => setScale(parseFloat(e.target.value))}
                                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
                                    />
                                </div>

                                <button
                                    onClick={handleSaveCrop}
                                    disabled={isLoading}
                                    className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold flex justify-center items-center gap-2"
                                >
                                    {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Check size={20} />}
                                    حفظ وتعيين الصورة
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
