'use client';

import React, { useState, useEffect } from 'react';
import { Play, Video } from 'lucide-react';

// ------------------------------------------------------------------
// HELPERS
// ------------------------------------------------------------------
const generateVideoEmbedCode = (url: string, options: any) => {
    if (!url) return null;

    const { videoType, autoplay, showControls, width, forceAutoplay } = options;
    // If we are forcing autoplay (clicked play button) OR user set autoplay, enable it.
    const isAutoplay = (autoplay || forceAutoplay) ? 1 : 0;
    const isControls = showControls ? 1 : 0;

    // Width style - Full width in its container, container handles actual width
    const styles = `width: 100%; height: 100%; position: absolute; top: 0; left: 0; border: none;`;

    // 1. YouTube
    // 1. YouTube
    if (videoType === 'youtube' || (videoType === 'auto' && (url.includes('youtube.com') || url.includes('youtu.be')))) {
        let videoId = '';
        console.log('Parsing YouTube URL:', url); // Debug

        // Robust Regex for commonly used YouTube URL formats
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);

        if (match && match[2].length === 11) {
            videoId = match[2];
        } else {
            // Fallback
            if (url.includes('v=')) videoId = url.split('v=')[1].split('&')[0];
            else if (url.includes('youtu.be/')) videoId = url.split('youtu.be/')[1].split('?')[0];
        }

        console.log('Extracted Video ID:', videoId); // Debug

        if (!videoId) return null;

        const src = `https://www.youtube.com/embed/${videoId}?autoplay=${isAutoplay}&controls=${isControls}&rel=0&modestbranding=1`;
        return `<iframe src="${src}" style="${styles}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    }

    // 2. Vimeo
    if (videoType === 'vimeo' || (videoType === 'auto' && url.includes('vimeo.com'))) {
        let videoId = '';
        const match = url.match(/vimeo\.com\/(\d+)/);
        if (match) videoId = match[1];

        if (!videoId) return null;

        const src = `https://player.vimeo.com/video/${videoId}?autoplay=${isAutoplay}&title=${isControls}&byline=${isControls}&portrait=${isControls}`;
        return `<iframe src="${src}" style="${styles}" frameborder="0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    }

    // 3. HTML5 (Direct or Fallback)
    return `<video src="${url}" style="${styles}" ${(autoplay || forceAutoplay) ? 'autoplay' : ''} ${showControls ? 'controls' : ''} playsinline></video>`;
};

// ------------------------------------------------------------------
// OVERLAY COMPONENT
// ------------------------------------------------------------------
interface ThumbnailOverlayProps {
    thumbnailUrl: string;
    playButtonStyle?: 'default' | 'circle' | 'square' | 'none' | 'كلاسيكي (مثلث)' | 'دائري' | 'مربع' | 'بدون زر';
    playButtonColor?: string;
    playButtonBgColor?: string;
    playButtonSize?: number;
    onClick: (e: React.MouseEvent) => void;
}

const VideoThumbnailOverlay = ({
    thumbnailUrl,
    playButtonStyle = 'كلاسيكي (مثلث)',
    playButtonColor = '#ffffff', // Default Icon Color (White)
    playButtonBgColor = '#ef4444', // Default BG (Red)
    playButtonSize = 64,
    onClick
}: ThumbnailOverlayProps) => { //... component code (body unchanged) ...

    // Normalize mapped styles to internal variants
    const getStyleVariant = () => {
        if (playButtonStyle === 'دائري') return 'circle';
        if (playButtonStyle === 'مربع') return 'square';
        if (playButtonStyle === 'بدون زر') return 'none';
        return 'default'; // 'كلاسيكي (مثلث)' or fallback
    };

    const variant = getStyleVariant();

    if (variant === 'none') {
        return (
            <div
                className="absolute inset-0 z-10 cursor-pointer group bg-black/5 overflow-hidden"
                onClick={onClick}
            >
                <img
                    src={thumbnailUrl}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    alt="Video Thumbnail"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
            </div>
        );
    }

    return (
        <div
            className="absolute inset-0 z-10 cursor-pointer group bg-black/5 overflow-hidden"
            onClick={onClick}
        >
            <img
                src={thumbnailUrl}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                alt="Video Thumbnail"
            />

            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />

            <div
                className={`
                    absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 m-0
                    flex items-center justify-center transition-all duration-300 group-hover:scale-110 shadow-xl border-2 border-white/20
                    ${variant === 'circle' ? 'rounded-full' : variant === 'square' ? 'rounded' : 'rounded-xl'}
                `}
                style={{
                    width: `${playButtonSize}px`,
                    height: `${playButtonSize}px`,
                    backgroundColor: playButtonBgColor, // Red by default
                    color: playButtonColor,
                    // Different look for "Classic"? 
                    // Request said "Classic (Triangle)". Actually usually classic IS just the triangle or a circle.
                    // Let's interpret "Classic" as the default bold look (Red Circle), and "Square" as Red Rounded Square.
                    // If the user wants JUST a triangle, that's usually "transparent bg".
                    // But per instructions: "default style... like triangle". 
                    // Let's stick to the prompt's request:
                    // 'Default/Classic': Render a right-pointing triangle inside the button.
                    // Wait, usually the "button" IS the container.
                    // Let's assume Classic = Circular. 
                    // Actually, let's strictly follow "Implement Conditional Rendering":
                    // 'Classic': Right pointing triangle inside the button?
                    // "Render a right-pointing triangle inside the button." implies a container.
                    // Let's make "Classic" = Circular container (standard), "Square" = Square container.
                }}
            >
                <Play fill="currentColor" size={playButtonSize * 0.45} className="ml-1 relative z-10" />

                {/* Pulse Animation for attention */}
                <div className="absolute inset-0 rounded-inherit animate-ping opacity-20 bg-white" style={{ borderRadius: 'inherit' }} />

                {/* Gloss effect */}
                <div className="absolute top-0 left-0 right-0 h-1/2 bg-linear-to-b from-white/20 to-transparent rounded-t-inherit pointer-events-none" />
            </div>
        </div>
    );
};


// ------------------------------------------------------------------
// MAIN COMPONENT
// ------------------------------------------------------------------
interface StableVideoEmbedProps {
    videoUrl: string;
    videoType: string;
    autoplay: boolean;
    showControls: boolean;
    width: number;
    // New Props
    customThumbnail?: string;
    playButtonStyle?: 'default' | 'circle' | 'square' | 'none' | 'كلاسيكي (مثلث)' | 'دائري' | 'مربع' | 'بدون زر';
    playButtonColor?: string;
    playButtonBgColor?: string;
    playButtonSize?: number;
}

// ------------------------------------------------------------------
// GLOBAL TYPES
// ------------------------------------------------------------------
declare global {
    interface Window {
        YT: any;
        onYouTubeIframeAPIReady: () => void;
        Vimeo: any;
    }
}

// ------------------------------------------------------------------
// HELPERS
// ------------------------------------------------------------------
const loadScript = (src: string, globalKey: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        if (window[globalKey as any]) {
            resolve();
            return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = reject;
        document.body.appendChild(script);
    });
};

// ------------------------------------------------------------------
// MAIN COMPONENT
// ------------------------------------------------------------------
interface StableVideoEmbedProps {
    videoUrl: string;
    videoType: string;
    autoplay: boolean;
    showControls: boolean;
    width: number;
    customThumbnail?: string;
    playButtonStyle?: 'default' | 'circle' | 'square' | 'none' | 'كلاسيكي (مثلث)' | 'دائري' | 'مربع' | 'بدون زر';
    playButtonColor?: string;
    playButtonBgColor?: string;
    playButtonSize?: number;
    // Advanced Props
    timestampCta?: any;
    showEndScreen?: boolean;
    endScreenTitle?: string;
    endScreenButtonText?: string;
    endScreenRedirectUrl?: string;
}

export const StableVideoEmbed = React.memo(({
    videoUrl, videoType, autoplay, showControls, width,
    customThumbnail, playButtonStyle, playButtonColor, playButtonBgColor, playButtonSize
}: StableVideoEmbedProps) => {

    const [isPlaying, setIsPlaying] = useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);
    const playerInstance = React.useRef<any>(null);
    const [isApiReady, setIsApiReady] = useState(false);

    // Detect Type
    const getPlatform = () => {
        if (videoType === 'youtube' || (videoType === 'auto' && (videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be')))) return 'youtube';
        if (videoType === 'vimeo' || (videoType === 'auto' && videoUrl.includes('vimeo.com'))) return 'vimeo';
        return 'html5';
    };

    const platform = getPlatform();

    // 1. Load APIs
    useEffect(() => {
        if (platform === 'youtube') {
            if (!window.YT) {
                loadScript('https://www.youtube.com/iframe_api', 'YT');
            } else {
                setIsApiReady(true);
            }
            // YT calls this global function when ready
            window.onYouTubeIframeAPIReady = () => setIsApiReady(true);
        } else if (platform === 'vimeo') {
            loadScript('https://player.vimeo.com/api/player.js', 'Vimeo').then(() => setIsApiReady(true));
        }
    }, [platform]);

    // 2. Initialize / Update Player
    useEffect(() => {
        if (!containerRef.current || !isApiReady && platform !== 'html5') return;
        if (platform === 'html5') return;

        // Cleanup previous instance
        if (playerInstance.current) {
            if (platform === 'youtube' && playerInstance.current.destroy) playerInstance.current.destroy();
            if (platform === 'vimeo' && playerInstance.current.destroy) playerInstance.current.destroy();
            playerInstance.current = null;
        }

        // --- YOUTUBE ---
        if (platform === 'youtube' && window.YT) {
            let videoId = '';
            const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
            const match = videoUrl.match(regExp);
            if (match && match[2].length === 11) videoId = match[2];

            if (videoId) {
                playerInstance.current = new window.YT.Player(containerRef.current, {
                    videoId: videoId,
                    width: '100%',
                    height: '100%',
                    playerVars: {
                        autoplay: autoplay || isPlaying ? 1 : 0,
                        controls: showControls ? 1 : 0,
                        rel: 0,
                        modestbranding: 1
                    },
                    events: {
                        onStateChange: (event: any) => {
                            if (event.data === window.YT.PlayerState.PLAYING) setIsPlaying(true);
                            if (event.data === window.YT.PlayerState.PAUSED) setIsPlaying(false);
                        }
                    }
                });
            }
        }

        // --- VIMEO ---
        else if (platform === 'vimeo' && window.Vimeo) {
            let videoId = '';
            const match = videoUrl.match(/vimeo\.com\/(\d+)/);
            if (match) videoId = match[1];

            if (videoId) {
                playerInstance.current = new window.Vimeo.Player(containerRef.current, {
                    id: videoId,
                    autoplay: autoplay || isPlaying,
                    controls: showControls,
                    width: 600 // Gets responsive via CSS
                });

                playerInstance.current.on('play', () => setIsPlaying(true));
                playerInstance.current.on('pause', () => setIsPlaying(false));
            }
        }

        // Cleanup on Unmount
        return () => {
            if (playerInstance.current) {
                if (platform === 'youtube' && playerInstance.current.destroy) playerInstance.current.destroy();
                // Vimeo destroy is async, but we can just nullify for this rapid editor context
                if (platform === 'vimeo' && playerInstance.current.destroy) playerInstance.current.destroy();
            }
        };
    }, [platform, isApiReady, videoUrl, autoplay, showControls]); // Fixed: Removed isPlaying to avoid infinite loop


    const handlePlayClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsPlaying(true);
        if (playerInstance.current) {
            if (platform === 'youtube' && playerInstance.current.playVideo) playerInstance.current.playVideo();
            if (platform === 'vimeo' && playerInstance.current.play) playerInstance.current.play();
        }
    };

    const hasThumbnail = !!customThumbnail;
    // Overlay logic: Show if we have thumb AND (Not playing AND Not Autoplay)
    const showOverlay = hasThumbnail && !isPlaying && !autoplay;

    return (
        <div
            className="relative mx-auto group bg-black"
            style={{
                width: `${width || 100}%`,
                maxWidth: '100%',
                aspectRatio: '16/9',
                borderRadius: 'inherit',
                overflow: 'hidden'
            }}
        >
            {/* Player Container */}
            {platform !== 'html5' && videoUrl ? (
                <div ref={containerRef} className={`w-full h-full ${showOverlay ? 'opacity-0' : 'opacity-100'}`} />
            ) : videoUrl && platform === 'html5' ? (
                <video
                    src={videoUrl}
                    className="w-full h-full object-cover"
                    controls={showControls}
                    autoPlay={autoplay || isPlaying}
                    playsInline
                />
            ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 border-2 border-dashed border-slate-300 rounded-lg">
                    <Video size={48} className="mb-2 opacity-50" />
                    <span className="text-sm font-medium">No Video Source</span>
                    <span className="text-xs text-slate-400 mt-1">Add a URL in the sidebar</span>
                </div>
            )}

            {/* Thumbnail Overlay */}
            {hasThumbnail && (
                <div
                    className={`absolute inset-0 z-20 transition-all duration-500 ease-in-out ${!showOverlay ? 'opacity-0 pointer-events-none scale-105' : 'opacity-100 cursor-pointer'}`}
                >
                    <VideoThumbnailOverlay
                        thumbnailUrl={customThumbnail!}
                        playButtonStyle={playButtonStyle}
                        playButtonColor={playButtonColor}
                        playButtonBgColor={playButtonBgColor}
                        playButtonSize={playButtonSize}
                        onClick={handlePlayClick}
                    />
                </div>
            )}
        </div>
    );
}, (prev, next) => {
    // Basic memo comparison
    return (
        prev.videoUrl === next.videoUrl &&
        prev.autoplay === next.autoplay &&
        prev.showControls === next.showControls &&
        prev.width === next.width &&
        prev.customThumbnail === next.customThumbnail &&
        prev.playButtonStyle === next.playButtonStyle &&
        prev.playButtonColor === next.playButtonColor &&
        prev.playButtonBgColor === next.playButtonBgColor &&
        prev.playButtonSize === next.playButtonSize
    );
});
