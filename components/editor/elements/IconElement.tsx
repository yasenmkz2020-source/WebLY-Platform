import React from 'react';
import * as Icons from 'lucide-react';

export const IconElement = ({ block, content, style, styles }: any) => {
    const finalContent = content || block?.content || {};
    const finalStyle = styles || style || block?.style || {};

    const iconName = finalContent.icon || 'Star';
    // @ts-ignore
    const LucideIcon = (Icons as any)[iconName] || Icons.Star;

    return (
        <div className="flex justify-center p-2" style={{ ...finalStyle }}>
            <LucideIcon size={parseInt(finalStyle.fontSize) || 32} color={finalStyle.color || '#000'} />
        </div>
    );
};
