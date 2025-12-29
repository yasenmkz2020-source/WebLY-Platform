import React from 'react';
import { FunnelBlock } from '../../types';

export const ButtonElement = ({ block }: { block: FunnelBlock }) => {
    const styles = block.style || {};
    const content = block.content || {};

    const element = block;

    const handleClick = async () => {
        if (element.content?.action !== 'submit') return;

        // 1. Get the Button and show 'Loading...' 
        const btn = document.getElementById(element.id);
        const originalText = btn?.innerText || 'Submit';
        if (btn) btn.innerText = '⏳ Processing...';

        try {
            // 2. Scrape all inputs on the page 
            const inputs = document.querySelectorAll('input, select, textarea');
            const data: any = {
                source: window.location.pathname.split('/').pop() || 'unknown_funnel',
                tags: ['New Lead']
            };

            // 3. Map inputs to Dashboard Field Names
            inputs.forEach((input: any) => {
                // The 'name' attribute comes from your CRM Mapping setting
                if (input.name === 'email') data.email = input.value;
                else if (input.name === 'full_name' || input.name === 'name') data.name = input.value;
                else if (input.name === 'phone') data.phone = input.value;
                else if (input.name && input.name !== 'custom') data[input.name] = input.value;
            });

            console.log('📤 Sending to Dashboard:', data);

            // 4. Send to your Dashboard API
            const res = await fetch('/api/contacts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                alert('✅ تم الحفظ بنجاح! (Saved to Contacts)');
                // Optional: Redirect to "Thank You" page
                // window.location.href = '/thank-you';
            } else {
                alert('❌ خطأ في الحفظ (Error saving contact)');
            }
        } catch (err) {
            console.error(err);
            alert('Connection Error');
        } finally {
            if (btn) btn.innerText = originalText;
        }
    };

    return (
        <div className="w-full relative" style={{ textAlign: styles.textAlign as any || 'center', padding: styles.margin || '0' }}>
            <button
                id={element.id}
                onClick={handleClick}
                className="px-8 py-3 transition-all transform active:scale-95 inline-flex items-center justify-center"
                style={{
                    backgroundColor: styles.backgroundColor || '#7c3aed',
                    color: styles.color || '#ffffff',
                    border: styles.border || 'none',
                    borderRadius: styles.borderRadius || '4px',
                    fontSize: styles.fontSize || '1rem',
                    fontWeight: styles.fontWeight || 'bold',
                    boxShadow: styles.boxShadow || '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                    opacity: styles.opacity || 1,
                    width: styles.width === '100%' ? '100%' : 'auto',
                    // Apply any other styles spread
                    ...styles,
                    // Ensure textAlign doesn't override flex centering of button text unless intended
                    textAlign: 'center'
                }}
            >
                {content.buttonText || content.text || 'Call to Action'}
            </button>
        </div>
    );
};
