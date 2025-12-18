import React, { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, Loader2, Crop } from 'lucide-react';
import { ImageCropperModal } from './ImageCropperModal';

interface ImageUploadControlProps {
    value?: string;
    onChange: (url: string) => void;
    label?: string;
    aspectRatio?: number;
    enableCropping?: boolean;
}

export const ImageUploadControl: React.FC<ImageUploadControlProps> = ({
    value,
    onChange,
    label = 'رفع صورة',
    aspectRatio = 16 / 9,
    enableCropping = true
}) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Cropper State
    const [isCropperOpen, setIsCropperOpen] = useState(false);
    const [tempImage, setTempImage] = useState<string>('');

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];

            // Simple validation
            if (!file.type.startsWith('image/')) {
                alert('Please upload an image file');
                return;
            }

            setIsLoading(true);

            // Read file
            const reader = new FileReader();
            reader.onload = (ev) => {
                if (ev.target?.result) {
                    const rawUrl = ev.target.result as string;

                    if (enableCropping) {
                        setTempImage(rawUrl);
                        setIsCropperOpen(true);
                        setIsLoading(false);
                    } else {
                        // Direct upload if cropping disabled
                        setTimeout(() => {
                            onChange(rawUrl);
                            setIsLoading(false);
                        }, 500);
                    }
                }
            };
            reader.readAsDataURL(file);

            // Reset input so same file can be selected again if needed
            e.target.value = '';
        }
    };

    const handleCropApply = (croppedUrl: string) => {
        onChange(croppedUrl);
        setIsCropperOpen(false);
        setTempImage('');
    };

    const handleCropCancel = () => {
        // Fallback to original image if cancelled? 
        // "Cancel (uses original image)" - from user text.
        if (tempImage) {
            onChange(tempImage);
        }
        setIsCropperOpen(false);
        setTempImage('');
    };

    return (
        <div className="w-full">
            {/* Cropper Modal */}
            <ImageCropperModal
                isOpen={isCropperOpen}
                imageUrl={tempImage}
                onApply={handleCropApply}
                onCancel={handleCropCancel}
                aspectRatio={aspectRatio}
            />

            {value ? (
                <div className="relative group rounded-lg overflow-hidden border border-gray-200 aspect-video bg-gray-50">
                    <img src={value} alt="Preview" className="w-full h-full object-cover" />

                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                            onClick={() => inputRef.current?.click()}
                            className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/30 backdrop-blur transition-colors"
                            title="Change Image"
                        >
                            <Upload size={16} />
                        </button>
                        {enableCropping && (
                            <button
                                onClick={() => {
                                    setTempImage(value);
                                    setIsCropperOpen(true);
                                }}
                                className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/30 backdrop-blur transition-colors"
                                title="Recrop"
                            >
                                <Crop size={16} />
                            </button>
                        )}
                        <button
                            onClick={() => onChange('')}
                            className="p-2 bg-red-500/20 text-red-500 rounded-lg hover:bg-red-500/40 backdrop-blur transition-colors"
                            title="Remove Image"
                        >
                            <X size={16} />
                        </button>
                    </div>
                </div>
            ) : (
                <div
                    onClick={() => inputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:border-violet-500 hover:bg-violet-50 transition-all group text-gray-400 hover:text-violet-600 gap-2"
                >
                    {isLoading ? (
                        <Loader2 size={24} className="animate-spin text-violet-600" />
                    ) : (
                        <>
                            <div className="w-10 h-10 rounded-full bg-gray-100 group-hover:bg-violet-100 flex items-center justify-center transition-colors">
                                <ImageIcon size={20} />
                            </div>
                            <span className="text-xs font-bold">{label}</span>
                        </>
                    )}
                </div>
            )}

            <input
                ref={inputRef}
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleFileSelect}
            />

            {/* Direct URL Input fallback */}
            {!value && !isLoading && (
                <div className="mt-2 flex items-center gap-2">
                    <span className="text-[10px] text-gray-400 whitespace-nowrap">أو رابط:</span>
                    <input
                        type="text"
                        className="w-full text-[10px] p-1 bg-transparent border-b border-gray-200 outline-none focus:border-violet-500"
                        placeholder="https://example.com/image.png"
                        onBlur={(e) => { if (e.target.value) onChange(e.target.value); }}
                    />
                </div>
            )}
        </div>
    );
};
