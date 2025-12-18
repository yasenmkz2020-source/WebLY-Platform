import React from 'react';
import { FunnelBlock } from '../../types';

import { marketingService } from '../../services/marketingService';

interface ButtonBlockProps {
    block: FunnelBlock;
    isPreviewMode?: boolean;
}

export const ButtonBlock: React.FC<ButtonBlockProps> = ({ block, isPreviewMode = false }) => {
    const { text, align, width, action, url } = block.content;
    const style = block.style as any;

    const handleClick = async (e: React.MouseEvent) => {
        if (!isPreviewMode) {
            e.preventDefault();
            return;
        }

        // Handle Actions
        if (action === 'url' && url) {
            window.open(url, '_blank');
        }
        else if (action === 'submit' || action === 'next_step') {
            e.preventDefault();

            // SIMULATE FORM SUBMISSION & MARKETING TAGS
            const marketingTags = block.action?.marketingTags;

            if (marketingTags && marketingTags.length > 0) {
                console.log('Processing Marketing Tags:', marketingTags);

                // Simulate capturing a contact (In a real app, this comes from the form state)
                try {
                    // 1. Create/Update Contact
                    const mockEmail = prompt("Enter email to simulate submission:", "visitor@example.com");
                    if (!mockEmail) return;

                    const contact = await marketingService.addContact({
                        email: mockEmail,
                        firstName: "Visitor",
                        tags: marketingTags,
                        sourceFunnelId: "current_funnel_id"
                    });

                    // 2. Log Activity
                    marketingService.logActivity({
                        contactId: contact.id,
                        type: 'SUBMIT_FORM',
                        details: { buttonText: text, tagsApplied: marketingTags }
                    });

                    alert(`✅ Success! Contact saved and tags applied: ${marketingTags.map((t: any) => t.name || t).join(', ')}`);
                } catch (error) {
                    console.error("Marketing Error", error);
                    alert("Error saving contact info");
                }
            } else {
                alert("Button Clicked! (No marketing tags configured)");
            }
        }
    };

    return (
        <div className={`w-full flex ${align === 'left' ? 'justify-start' : align === 'right' ? 'justify-end' : 'justify-center'}`}>
            <a
                href={url || '#'}
                onClick={handleClick}
                className={`transition-transform active:scale-95 inline-block text-center cursor-pointer ${!isPreviewMode ? 'pointer-events-none' : ''}`}
                style={{
                    ...style,
                    width: width === 'full' ? '100%' : 'auto',
                    display: 'inline-block',
                    textDecoration: 'none'
                }}
            >
                {text || 'Click Me'}
            </a>
        </div>
    );
};
