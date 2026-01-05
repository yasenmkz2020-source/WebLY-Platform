import React from 'react';
import { FunnelBlock } from '../../types';

// Helper to convert raw URLs to Embed Friendly URLs
const getEmbedUrl = (url: string) => {
    if (!url) return "";

    try {
        let videoId = "";

        // Handle YouTube Shorts/Share (youtu.be/)
        if (url.includes("youtu.be/")) {
            videoId = url.split("youtu.be/")[1]?.split("?")[0];
        }
        // Handle standard YouTube (watch?v=) - Strict & split
        else if (url.includes("youtube.com/watch")) {
            videoId = url.split("v=")[1]?.split("&")[0];
        }

        // Handle Vimeo
        else if (url.includes("vimeo.com/")) {
            videoId = url.split("vimeo.com/")[1]?.split("/")[0];
            // Additional check for query params in vimeo if any (usually not but safe to split ?)
            videoId = videoId?.split("?")[0];

            if (videoId && /^\d+$/.test(videoId)) {
                return `https://player.vimeo.com/video/${videoId}`;
            }
            // If vimeo logic fails match, return empty or original? 
            // User logic returns formatted vimeo here.
        }

        if (videoId) return `https://www.youtube.com/embed/${videoId}`;

        return url;
    } catch (e) {
        return "";
    }
};

interface VideoElementProps {
    block: FunnelBlock;
    isPreviewMode: boolean;
}

export const VideoElement: React.FC<VideoElementProps> = ({ block, isPreviewMode }) => {
    // Safe access to nested content
    const content = (block.content as any) || {};
    const rawSrc = content.src || content.videoUrl || content.url || "";
    const embedSrc = getEmbedUrl(rawSrc);

    // If no URL is provided, show the placeholder
    if (!embedSrc) {
        return (
            <div className={`relative w-full min-h-[300px] bg-slate-900 flex items-center justify-center text-slate-500 border-2 border-dashed border-slate-700 rounded-lg`} style={{ ...block.style } as any}>
                <div className="flex flex-col items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
                    <span className="mt-2 text-sm">No video source</span>
                    <div className="mt-2 text-[10px] text-red-500 bg-white p-1 rounded font-mono">DEBUG SRC: {rawSrc}</div>
                </div>
            </div>
        );
    }

    // Render the working iframe
    return (
        <div className={`relative w-full aspect-video rounded-lg overflow-hidden shadow-lg bg-black`} style={{ ...block.style } as any}>
            <div className="absolute top-0 left-0 z-50 text-[10px] text-red-500 bg-white p-1 font-mono">DEBUG SRC: {rawSrc}</div>
            <iframe
                width="100%"
                height="100%"
                src={embedSrc}
                title="Video player"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute top-0 left-0 w-full h-full"
            />
            {/* Overlay for Edit Mode to prevent interaction and allow selection */}
            {!isPreviewMode && (
                <div className="absolute inset-0 z-10 bg-transparent cursor-pointer" title="Click to edit video settings"></div>
            )}
        </div>
    );
};
