import React from 'react';
import { Facebook, Linkedin, Instagram, MessageCircle, Phone, Mail } from 'lucide-react';

export const SocialShareElement = ({ block, content, style, styles }: any) => {
    const finalContent = content || block?.content || {};
    const finalStyle = styles || style || block?.style || {};

    const platform = finalContent.platform || 'facebook';
    const label = finalContent.label || 'Share';

    // Custom X Logo
    const XLogo = () => (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5 fill-current">
            <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
        </svg>
    );

    const getPlatformConfig = () => {
        switch (platform) {
            case 'x':
            case 'twitter': return { icon: <XLogo />, defaultColor: '#000000' };
            case 'instagram': return { icon: <Instagram size={18} />, defaultColor: '#E1306C' };
            case 'whatsapp': return { icon: <Phone size={18} />, defaultColor: '#25D366' };
            case 'messenger': return { icon: <MessageCircle size={18} />, defaultColor: '#0084FF' };
            case 'linkedin': return { icon: <Linkedin size={18} />, defaultColor: '#0077B5' };
            case 'email': return { icon: <Mail size={18} />, defaultColor: '#EA4335' };
            default: return { icon: <Facebook size={18} />, defaultColor: '#1877F2' };
        }
    };

    const config = getPlatformConfig();

    return (
        <button className='flex items-center justify-center gap-2 px-6 py-2 rounded transition hover:opacity-90'
            style={{
                backgroundColor: finalStyle.backgroundColor || config.defaultColor,
                color: finalStyle.color || '#ffffff',
                width: finalStyle.width === '100%' ? '100%' : 'auto',
                boxShadow: finalStyle.boxShadow || 'none',
                borderRadius: finalStyle.borderRadius || '4px',
                ...finalStyle
            }}
        >
            {config.icon}
            <span className="font-bold text-sm">{label}</span>
        </button>
    );
};
