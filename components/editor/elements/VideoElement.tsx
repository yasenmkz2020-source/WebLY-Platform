import React from 'react';
import { FunnelBlock } from '../../types';
import { StableVideoEmbed } from '../../blocks/StableVideoEmbed';

interface VideoElementProps {
    block: FunnelBlock;
    isPreviewMode: boolean;
}

export const VideoElement: React.FC<VideoElementProps> = ({ block, isPreviewMode }) => {
    return (
        <div className={`relative text-${block.style?.align || 'center'}`} style={{ ...block.style } as any}>
            <StableVideoEmbed
                videoUrl={block.content?.videoUrl || block.content?.url || ''}
                videoType={block.content?.videoType || 'auto'}
                autoplay={block.style?.autoplay || false}
                showControls={block.style?.showControls !== false}
                width={parseInt(block.style?.width as string) || 100}
                customThumbnail={block.content?.customThumbnail}
                playButtonStyle={block.style?.playButtonStyle}
                playButtonColor={block.style?.playButtonColor}
                playButtonBgColor={block.style?.playButtonBgColor}
                playButtonSize={block.style?.playButtonSize ? parseInt(block.style?.playButtonSize as string) : undefined}
                // Advanced Features
                timestampCta={block.content?.timestampCta}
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
