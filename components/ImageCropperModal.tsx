import React, { useState, useRef, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, Check, RotateCcw, Image as ImageIcon } from 'lucide-react';

interface ImageCropperModalProps {
    imageUrl: string;
    aspectRatio?: number; // e.g., 16/9. If undefined, free or square default? Let's default to standard video 16:9 for now or 1:1 depending on context.
    onApply: (croppedImageUrl: string) => void;
    onCancel: () => void;
    isOpen: boolean;
}

export const ImageCropperModal: React.FC<ImageCropperModalProps> = ({
    imageUrl,
    aspectRatio = 16 / 9,
    onApply,
    onCancel,
    isOpen
}) => {
    const [zoom, setZoom] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

    const imageRef = useRef<HTMLImageElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Reset state when new image opens
    useEffect(() => {
        if (isOpen) {
            setZoom(1);
            setPosition({ x: 0, y: 0 });
        }
    }, [isOpen, imageUrl]);

    if (!isOpen) return null;

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        setPosition({
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y
        });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleApply = () => {
        if (!imageRef.current) return;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Determine output dimensions (based on original image natural size or fixed?)
        // Let's us a high resolution base, e.g., width 1280.
        const outputWidth = 1280;
        const outputHeight = outputWidth / aspectRatio;

        canvas.width = outputWidth;
        canvas.height = outputHeight;

        // Calculate source rectangle
        // The visible area in the cropper corresponds to the canvas.
        // We need to map the "rendered" position/scale back to the source image.

        // This math is tricky without the exact container dims. 
        // Strategy:
        // 1. Get relationship between container pixels and image natural pixels.
        // 2. The 'crop window' is the containerRef (or a child of it).
        // Let's assume the crop window in UI is, say, 600px wide.

        // Easier Strategy: Draw image to canvas as is transformed.

        // Draw standard background
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const img = imageRef.current;

        // We need the rendered dimensions of the image in the UI relative to the crop box.
        // But simply: 
        // Canvas Center = (outputWidth/2, outputHeight/2)
        // Image Center should be offset by `position` (scaled to output space)
        // Image Scale should be `zoom` (relative to "contain" or "cover" fit?)

        // Let's use the UI math directly if possible.
        // UI Crop Box width = 'boxWidth'
        // UI Image rendered width = img.width * zoom * scaleFactor (where scaleFactor maps natural to UI)

        // Let's define:
        // The output canvas represents the "crop frame".
        // The image is drawn onto it with transforms.

        // Find scale to fit height or width by default (Cover style)
        const scaleToCover = Math.max(outputWidth / img.naturalWidth, outputHeight / img.naturalHeight);

        // Total active scale
        const finalScale = scaleToCover * zoom;

        // Center of canvas
        const cx = outputWidth / 2;
        const cy = outputHeight / 2;

        // Offset from Position (The position x,y in UI is likely in pixels. We need to normalize it).
        // Let's assume position.x in UI is "pixels moved".
        // Use a multiplier? 
        // Let's try to map strictly.
        // In UI: We see a box. We drag image. 
        // If image moves +100px in UI.

        // Let's simplify:
        // We'll calculate the offsets based on the UI logic reused for Canvas.
        ctx.translate(cx, cy);
        ctx.translate(position.x * (outputWidth / 600), position.y * (outputWidth / 600)); // Assuming UI box is approx 600px, we scale the delta. This is an approximation.
        // Ideally we measure the UI box.

        // BETTER:
        // Just rely on the imageRef's bounding client rect vs the container's bounding rect.

    };

    // REVISED CROP LOGIC
    const handleCrop = () => {
        const img = imageRef.current;
        const container = containerRef.current;
        if (!img || !container) return;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Output size
        const targetWidth = 1280;
        const targetHeight = targetWidth / aspectRatio;

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        // The "container" is the Crop Frame.
        const containerRect = container.getBoundingClientRect();
        const imgRect = img.getBoundingClientRect();

        // Calculate the scale of the "rendered image" relative to the "output canvas"
        // The container width in pixels corresponds to targetWidth.
        const outputScale = targetWidth / containerRect.width;

        // Image position relative to container
        const relX = (imgRect.left - containerRect.left) * outputScale;
        const relY = (imgRect.top - containerRect.top) * outputScale;
        const relWidth = imgRect.width * outputScale;
        const relHeight = imgRect.height * outputScale;

        // Draw
        ctx.drawImage(img, relX, relY, relWidth, relHeight);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        onApply(dataUrl);
    };



    const handleZoomUpdate = (newZoomRaw: number) => {
        const newZoom = Math.min(3, Math.max(0.01, newZoomRaw));
        const safeOldZoom = zoom <= 0.001 ? 0.001 : zoom;
        const scale = safeOldZoom === 0 ? 1 : newZoom / safeOldZoom;

        setPosition({
            x: position.x * scale,
            y: position.y * scale
        });
        setZoom(newZoom);
    };

    const handleWheel = (e: React.WheelEvent) => {
        e.stopPropagation();
        // Zoom step: 1% per tick
        const delta = e.deltaY > 0 ? -0.01 : 0.01;
        handleZoomUpdate(zoom + delta);
    };

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-white dark:bg-gray-800 z-10">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                        <ImageIcon size={20} className="text-violet-500" />
                        قص وتعديل الصورة
                    </h3>
                    <button onClick={onCancel} className="text-gray-500 hover:text-gray-700 dark:text-gray-400">
                        <X size={24} />
                    </button>
                </div>

                {/* Workspace */}
                <div
                    className="flex-1 bg-[#1a1a1a] relative overflow-hidden flex items-center justify-center p-8 select-none"
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onMouseMove={handleMouseMove}
                    onWheel={handleWheel}
                >
                    {/* The Crop Frame (Fixed Size/Ratio) */}
                    <div
                        ref={containerRef}
                        className="relative overflow-hidden shadow-2xl outlineOutline flex items-center justify-center bg-black"
                        style={{
                            width: '600px', // Base width
                            height: `${600 / aspectRatio}px`,
                            maxWidth: '100%',
                            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.5)', // Darken outside
                            border: '2px solid rgba(255, 255, 255, 0.5)'
                        }}
                    >
                        {/* Draggable Image */}
                        <img
                            ref={imageRef}
                            src={imageUrl}
                            alt="Crop Target"
                            draggable={false}
                            className="max-w-none origin-center cursor-move"
                            style={{
                                transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
                                transition: isDragging ? 'none' : 'transform 0.1s ease-out'
                            }}
                            onMouseDown={handleMouseDown}
                        />

                        {/* Grid Overlay */}
                        <div className="absolute inset-0 pointer-events-none opacity-30">
                            <div className="w-full h-1/3 border-b border-white/50 absolute top-0"></div>
                            <div className="w-full h-1/3 border-b border-white/50 absolute top-1/3"></div>
                            <div className="h-full w-1/3 border-r border-white/50 absolute left-0"></div>
                            <div className="h-full w-1/3 border-r border-white/50 absolute left-1/3"></div>
                        </div>
                    </div>
                </div>

                {/* Controls */}
                <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex flex-col gap-4">

                    {/* Zoom Slider */}
                    <div className="flex items-center gap-4 max-w-md mx-auto w-full">
                        <ZoomOut size={16} className="text-gray-400" />
                        <input
                            type="range"
                            min="1"
                            max="300"
                            step="1"
                            value={zoom * 100}
                            onChange={(e) => handleZoomUpdate(parseFloat(e.target.value) / 100)}
                            onWheel={handleWheel}
                            className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-violet-600"
                        />
                        <ZoomIn size={16} className="text-gray-400" />
                        <span className="text-xs font-mono w-10 text-center">{Math.round(zoom * 100)}%</span>

                        <button
                            onClick={() => { setZoom(1); setPosition({ x: 0, y: 0 }); }}
                            className="p-2 hover:bg-gray-100 rounded-full text-gray-500"
                            title="Reset"
                        >
                            <RotateCcw size={16} />
                        </button>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            onClick={onCancel}
                            className="px-6 py-2 rounded-lg border border-gray-300 font-medium hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700"
                        >
                            إلغاء
                        </button>
                        <button
                            onClick={handleCrop}
                            className="px-8 py-2 rounded-lg bg-violet-600 text-white font-bold hover:bg-violet-700 shadow-lg flex items-center gap-2"
                        >
                            <Check size={18} /> تطبيق
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
