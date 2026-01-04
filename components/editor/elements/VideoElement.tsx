import React from 'react';
import { FunnelBlock } from '../../types';
import { StableVideoEmbed } from '../../blocks/StableVideoEmbed';

interface VideoElementProps {
    block: FunnelBlock;
    isPreviewMode: boolean;
}

// Helper to convert diverse video URLs into embed-friendly formats (if needed by iframe)
// although StableVideoEmbed handles this, sanitizing here ensures consistency.
const getEmbedLink = (url: string) => {
    if (!url) return "";

    // YouTube Standard
    if (url.includes("youtube.com/watch")) {
        // Handle cases like watch?v=ID&feature=share
        const videoId = url.split("v=")[1]?.split("&")[0];
        return `https://www.youtube.com/embed/${videoId}`;
    }

    // YouTube Short
    if (url.includes("youtu.be/")) {
        const videoId = url.split("youtu.be/")[1]?.split("?")[0];
        return `https://www.youtube.com/embed/${videoId}`;
    }

    // Vimeo
    if (url.includes("vimeo.com/")) {
        // Handles vimeo.com/123456
        const videoId = url.split("vimeo.com/")[1]?.split("/")[0]; // split / just in case of extra path params
        // Only return if we found an ID, otherwise return original (might be already embed or invalid)
        if (videoId && /^\d+$/.test(videoId)) {
            return `https://player.vimeo.com/video/${videoId}`;
        }
    }

    return url;
};

export const VideoElement: React.FC<VideoElementProps> = ({ block, isPreviewMode }) => {
    return (
        <div className={`relative text-${block.style?.align || 'center'}`} style={{ ...block.style } as any}>
            <StableVideoEmbed
                videoUrl={getEmbedLink((block.content as any)?.src || (block.content as any)?.videoUrl || (block.content as any)?.url || '')}
                videoType={(block.content as any)?.videoType || 'auto'}
                autoplay={block.style?.autoplay || false}
                showControls={block.style?.showControls !== false}
                width={parseInt(block.style?.width as string) || 100}
                customThumbnail={(block.content as any)?.customThumbnail}
                playButtonStyle={block.style?.playButtonStyle}
                playButtonColor={block.style?.playButtonColor}
                playButtonBgColor={block.style?.playButtonBgColor}
                playButtonSize={block.style?.playButtonSize ? parseInt(block.style?.playButtonSize as string) : undefined}
                // Advanced Features
                timestampCta={(block.content as any)?.timestampCta}
                showEndScreen={block.action?.showEndScreen}
                endScreenTitle={block.action?.endScreenTitle}
                endScreenButtonText={block.action?.endScreenButtonText}
                endScreenRedirectUrl={block.action?.endScreenRedirectUrl}
            />
            {/* Overlay for Edit Mode to prevent interaction and allow selection */}
            {!isPreviewMode && (
                <div className="absolute inset-0 z-10 bg-transparent cursor-pointer" title="Click to edit video settings"></div>
            )}
        </div>
    );
};
