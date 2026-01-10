import React, { useMemo } from 'react';
import { FunnelBlock, FunnelRow, FunnelSection } from '../../types';
import { ArrowRight, Box, Type, MousePointerClick, Image as ImageIcon, Video, Columns, Layout, Trash2, Clock, HelpCircle, BoxSelect, Code, LayoutGrid, Palette, Square, Monitor, Music, Minus, Share2, Star } from 'lucide-react';
import { CommonSettings } from './settings/CommonSettings';
import { ButtonSettings } from './settings/ButtonSettings';
import { MediaSettings } from './settings/MediaSettings';
import { FormSettings } from './settings/FormSettings';
import { SpacingControl } from './settings/SpacingControl';
import { ShadowControl } from './settings/ShadowControl';
import { VisibilityControl } from './settings/VisibilityControl';
import { BorderControl } from './settings/BorderControl';
import { TypographyControl } from './settings/TypographyControl';
import { ActionControl } from './settings/ActionControl';
import { IconPicker } from './settings/IconPicker';

// 🟢 BUFFERED INPUT COMPONENT (Fixes Locked Inputs)
const BufferedTextArea = ({ value, onCommit, id, placeholder, className, rows }: { value: string, onCommit: (val: string) => void, id: string, placeholder?: string, className?: string, rows?: number }) => {
    const [localValue, setLocalValue] = React.useState(value);

    // Sync when the selected element changes
    React.useEffect(() => {
        setLocalValue(value);
    }, [id]);

    // REAL-TIME UPDATE LOGIC
    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newVal = e.target.value;
        setLocalValue(newVal);
        onCommit(newVal); // Trigger update immediately on every keystroke
    };

    return (
        <textarea
            value={localValue}
            onChange={handleChange}
            // onBlur removed as onChange handles it
            className={className || 'w-full border rounded p-2 text-sm min-h-[120px] focus:ring-2 focus:ring-purple-500 outline-none transition'}
            placeholder={placeholder}
            rows={rows}
        />
    );
};

const BufferedInput = ({ value, onCommit, id, placeholder, className, type = 'text', checked }: { value?: string, onCommit: (val: any) => void, id: string, placeholder?: string, className?: string, type?: string, checked?: boolean }) => {
    const [localValue, setLocalValue] = React.useState(value || '');
    const [localChecked, setLocalChecked] = React.useState(checked || false);

    React.useEffect(() => {
        setLocalValue(value || '');
        setLocalChecked(checked || false);
    }, [id]);

    const handleBlur = () => {
        if (type === 'checkbox') {
            if (localChecked !== checked) onCommit(localChecked);
        } else {
            if (localValue !== value) onCommit(localValue);
        }
    };

    const handleChange = (e: any) => {
        if (type === 'checkbox') {
            setLocalChecked(e.target.checked);
            // Checkboxes usually need instant feedback, but let's buffer them too if requested, 
            // though usually 'locked' refers to text typing. 
            // Actually, for checkboxes, instant commit is usually fine/better unless checking triggers heavy re-renders. 
            // I'll commit immediately for checkboxes for now to standard UX, but support buffering if needed.
            // Wait, for this task, 'locked' is about typing. I'll focus on text inputs.
            onCommit(e.target.checked);
        } else {
            setLocalValue(e.target.value);
        }
    };

    return (
        <input
            type={type}
            checked={type === 'checkbox' ? localChecked : undefined}
            value={type !== 'checkbox' ? localValue : undefined}
            onChange={handleChange}
            onBlur={type !== 'checkbox' ? handleBlur : undefined}
            className={className}
            placeholder={placeholder}
        />
    );
};

interface PropertiesPanelProps {
    element: FunnelBlock | FunnelRow | FunnelSection;
    elementType: 'block' | 'row' | 'section';
    onUpdate: (updates: any) => void;
    onClose: () => void;
    onDelete?: () => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ element, elementType, onUpdate, onClose, onDelete }) => {
    const block = element as any;
    let normalizedType = block.type?.toLowerCase() || '';
    if (elementType === 'section') normalizedType = 'section';
    else if (elementType === 'row' || normalizedType.startsWith('row')) normalizedType = 'row';

    const isFullyControlled = ['section', 'row', 'headline', 'subheadline', 'paragraph', 'text', 'button', 'bullet-list', 'list', 'audio', 'divider', 'social', 'icon', 'image', 'video', 'countdown', 'faq', 'content-box', 'html'].includes(normalizedType);

    const handleUpdate = (path: string | object, value?: any) => {
        if (typeof path === 'object') {
            const payload = path;
            console.log("Sending Update Payload:", payload);
            onUpdate(payload);
        } else {
            if (path.includes('.')) {
                const [parent, key] = path.split('.');
                const currentParentObj = (element as any)[parent] || {};
                onUpdate({
                    [parent]: {
                        ...currentParentObj,
                        [key]: value
                    }
                });
            } else {
                onUpdate({ [path]: value });
            }
        }
    };

    const headerInfo = useMemo(() => {
        if (elementType === 'section') return { label: 'خصائص القسم', icon: <Layout size={16} />, sub: 'تعديل القسم' };
        if (elementType === 'row') return { label: 'خصائص الصف', icon: <Columns size={16} />, sub: 'تعديل الصف' };

        if (!block.type) return { label: 'غير معروف', icon: <Box size={16} />, sub: 'Unknown' };

        switch (normalizedType) {
            case 'text': return { label: 'خصائص النص', icon: <Type size={16} />, sub: 'Text Element' };
            case 'headline': return { label: 'خصائص العنوان', icon: <Type size={16} />, sub: 'Headline Element' };
            case 'subheadline': return { label: 'خصائص العنوان الفرعي', icon: <Type size={16} />, sub: 'Sub-headline' };
            case 'paragraph': return { label: 'خصائص الفقرة', icon: <Type size={16} />, sub: 'Paragraph Element' };
            case 'button': return { label: 'خصائص الزر', icon: <MousePointerClick size={16} />, sub: 'Button Element' };
            case 'image': return { label: 'خصائص الصورة', icon: <ImageIcon size={16} />, sub: 'Image Element' };
            case 'video': return { label: 'خصائص الفيديو', icon: <Video size={16} />, sub: 'Video Element' };
            case 'audio': return { label: 'خصائص الصوت', icon: <Music size={16} />, sub: 'Audio Element' };
            case 'input': return { label: 'خصائص الحقل', icon: <Type size={16} />, sub: 'Form Input' };
            case 'bullet-list':
            case 'list':
                return { label: 'قائمة نقطية', icon: <BoxSelect size={16} />, sub: 'List Element' };
            case 'divider': return { label: 'فاصل', icon: <Minus size={16} />, sub: 'Divider Element' };
            case 'social': return { label: 'مشاركة', icon: <Share2 size={16} />, sub: 'Social Share' };
            case 'icon': return { label: 'أيقونة', icon: <Star size={16} />, sub: 'Icon Element' };

            case 'form-container': return { label: 'نموذج', icon: <Box size={16} />, sub: 'Form Container' };
            case 'countdown': return { label: 'عداد تنازلي', icon: <Clock size={16} />, sub: 'Countdown Timer' };
            case 'faq': return { label: 'أسئلة شائعة', icon: <HelpCircle size={16} />, sub: 'FAQ List' };
            case 'content-box': return { label: 'صندوق محتوى', icon: <BoxSelect size={16} />, sub: 'Content Box' };
            case 'html': return { label: 'كود HTML', icon: <Code size={16} />, sub: 'Raw HTML' };
            default: return { label: 'خصائص العنصر', icon: <Box size={16} />, sub: `${block.type} Element` };
        }
    }, [block.type, elementType, normalizedType]);

    const renderSpecificSettings = () => {
        const updateElement = (id: string, updates: any) => onUpdate(updates);

        const styles = block.style || {};
        const updateStyles = (newStyles: any) => onUpdate({ style: { ...styles, ...newStyles } });

        const handleContentChange = (key: string, value: any) => {
            // Deep merge content to prevent overwriting other fields (like style, src, etc.)
            const currentContent = typeof block.content === 'object' ? block.content : {};
            onUpdate({
                content: {
                    ...currentContent,
                    [key]: value
                }
            });
        };

        switch (normalizedType) {
            // 🔊 AUDIO SETTINGS
            case 'audio':
                const audioSrc = block.content?.src || (typeof block.content === 'string' ? block.content : '');
                return (
                    <div className='flex flex-col gap-6 px-1 pb-10 animate-in fade-in slide-in-from-top-2 duration-300'>
                        {/* 1. Audio File Source */}
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800 flex items-center gap-2'>
                                <Music size={16} className='text-purple-600' /> ملف الصوت (Audio Source)
                            </h4>
                            <label className='text-[10px] uppercase font-bold text-slate-500 mb-2 block'>Audio URL</label>
                            <BufferedTextArea
                                id={block.id}
                                placeholder='https://example.com/audio.mp3'
                                value={audioSrc}
                                onCommit={(val) => handleContentChange('src', val)}
                                className='w-full border rounded p-2 text-xs bg-slate-50 focus:bg-white transition dir-ltr font-mono'
                                rows={2}
                            />
                            <p className='text-[10px] text-slate-400 mt-2'>
                                * Supports MP3, WAV. Paste a direct link.
                            </p>
                        </div>

                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );

            // ➖ DIVIDER SETTINGS
            case 'divider':
                return (
                    <div className='flex flex-col gap-6 px-1 pb-10 animate-in fade-in slide-in-from-top-2 duration-300'>
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800 flex items-center gap-2'>
                                <Minus size={16} className='text-purple-600' /> الخط (Line Style)
                            </h4>
                            {/* Color */}
                            <div className='flex items-center justify-between bg-slate-50 p-2 rounded mb-2'>
                                <span className='text-xs font-bold text-slate-500'>Color</span>
                                <input type='color' value={styles.color || '#e2e8f0'}
                                    onChange={(e) => updateStyles({ color: e.target.value })}
                                    className='w-6 h-6 rounded cursor-pointer border-none bg-transparent' />
                            </div>
                            {/* Thickness */}
                            <div className='mb-2'>
                                <label className='text-[10px] text-slate-500 font-bold block mb-1'>Thickness (سمك)</label>
                                <input type='range' min='1' max='10' className='w-full accent-purple-600'
                                    value={parseInt(styles.thickness) || 2}
                                    onChange={(e) => updateStyles({ thickness: e.target.value + 'px' })} />
                            </div>
                            {/* Width % */}
                            <div>
                                <label className='text-[10px] text-slate-500 font-bold block mb-1'>Width (العرض)</label>
                                <input type='range' min='10' max='100' className='w-full accent-purple-600'
                                    value={parseInt(styles.width) || 100}
                                    onChange={(e) => updateStyles({ width: e.target.value + '%' })} />
                            </div>
                        </div>

                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );

            // 📢 SOCIAL SHARE SETTINGS
            case 'social':
                return (
                    <div className='flex flex-col gap-6 px-1 pb-10 animate-in fade-in slide-in-from-top-2 duration-300'>
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800 flex items-center gap-2'>
                                <Share2 size={16} className='text-purple-600' /> منصة المشاركة (Platform)
                            </h4>

                            <div className="mb-3">
                                <select
                                    value={block.content?.platform || 'facebook'}
                                    onChange={(e) => handleContentChange('platform', e.target.value)}
                                    className='w-full border rounded p-2 text-xs mb-3 bg-white focus:ring-1 focus:ring-purple-500'
                                >
                                    <option value='facebook'>Facebook</option>
                                    <option value='x'>X (Twitter)</option>
                                    <option value='instagram'>Instagram</option>
                                    <option value='whatsapp'>WhatsApp</option>
                                    <option value='messenger'>Messenger</option>
                                    <option value='linkedin'>LinkedIn</option>
                                    <option value='email'>Email</option>
                                </select>

                                <label className='text-[10px] uppercase font-bold text-slate-500 mb-1 block'>Button Label</label>
                                <BufferedInput
                                    id={block.id}
                                    value={block.content?.label || 'Share'}
                                    onCommit={(val) => handleContentChange('label', val)}
                                    className='w-full border rounded p-2 text-xs'
                                    placeholder='e.g. Share on X'
                                />
                            </div>

                            <div className="flex items-center justify-between mb-3 border p-2 rounded">
                                <span className="text-xs font-bold text-slate-600">Full Width</span>
                                <input
                                    type="checkbox"
                                    checked={styles.width === '100%'}
                                    onChange={(e) => updateStyles({ width: e.target.checked ? '100%' : 'auto' })}
                                />
                            </div>

                            <div className='flex items-center justify-between bg-slate-50 p-2 rounded mb-2'>
                                <span className='text-xs font-bold text-slate-500'>Button Color</span>
                                <input type='color' value={styles.backgroundColor || '#1877F2'}
                                    onChange={(e) => updateStyles({ backgroundColor: e.target.value })}
                                    className='w-6 h-6 rounded cursor-pointer border-none bg-transparent' />
                            </div>
                        </div>

                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );

            // ⭐ ICON SETTINGS
            case 'icon':
                return (
                    <div className='flex flex-col gap-6 px-1 pb-10 animate-in fade-in slide-in-from-top-2 duration-300'>
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800 flex items-center gap-2'>
                                <Star size={16} className='text-purple-600' /> إعدادات الأيقونة
                            </h4>

                            {/* 🟢 NEW: Icon Picker */}
                            <div className="mb-3">
                                <label className='text-[10px] uppercase font-bold text-slate-500 mb-1 block'>Icon Name</label>
                                <IconPicker
                                    value={block.content?.icon || 'Star'}
                                    onChange={(val: string) => handleContentChange('icon', val)}
                                />
                            </div>

                            <div className='grid grid-cols-2 gap-2 mt-2'>
                                <div>
                                    <label className='text-[10px] text-slate-500 font-bold block mb-1'>Size (px)</label>
                                    <input type='number' value={parseInt(styles.fontSize) || 48}
                                        onChange={(e) => updateStyles({ fontSize: e.target.value + 'px' })}
                                        className='w-full border rounded p-1.5 text-xs' />
                                </div>
                                <div>
                                    <label className='text-[10px] text-slate-500 font-bold block mb-1'>Color</label>
                                    <div className='flex items-center justify-end border rounded p-1'>
                                        <input type='color' value={styles.color || '#F59E0B'}
                                            onChange={(e) => updateStyles({ color: e.target.value })}
                                            className='w-8 h-8 rounded border-none cursor-pointer bg-transparent' />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );

            // 📋 LIST SETTINGS
            case 'list':
            case 'bullet-list': {
                const items = Array.isArray(block.content) ? block.content : ['Item 1', 'Item 2', 'Item 3'];

                const updateListItem = (idx: number, val: string) => {
                    const newItems = [...items];
                    newItems[idx] = val;
                    updateElement(block.id, { content: newItems });
                };
                const addListItem = () => updateElement(block.id, { content: [...items, 'New Item'] });
                const removeListItem = (idx: number) => {
                    const newItems = items.filter((_: any, i: number) => i !== idx);
                    updateElement(block.id, { content: newItems });
                };

                return (
                    <div className='flex flex-col gap-6 px-1 pb-10 animate-in fade-in slide-in-from-top-2 duration-300'>
                        {/* LIST ITEMS MANAGER */}
                        <div className='border-b border-slate-100 pb-4'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800 flex items-center gap-2'>
                                <BoxSelect size={16} className="text-purple-600" /> القائمة (List Items)
                            </h4>
                            <div className='flex flex-col gap-2'>
                                {items.map((item: string, i: number) => (
                                    <div key={i} className='flex items-center gap-2'>
                                        <span className='text-xs font-bold text-slate-400 w-4'>{i + 1}.</span>
                                        <input
                                            type='text'
                                            value={item}
                                            onChange={(e) => updateListItem(i, e.target.value)}
                                            className='flex-1 border rounded p-1.5 text-xs focus:ring-1 focus:ring-purple-500 outline-none'
                                        />
                                        <button onClick={() => removeListItem(i)} className='text-slate-400 hover:text-red-500 transition-colors'>
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))}
                                <button onClick={addListItem} className='mt-2 flex items-center justify-center gap-2 text-xs font-bold text-purple-600 bg-purple-50 p-2 rounded hover:bg-purple-100 transition'>
                                    + إضافة عنصر
                                </button>
                            </div>
                        </div>

                        {/* LIST STYLING */}
                        <div className='border-b border-slate-100 pb-4'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800 flex items-center gap-2'>
                                <Palette size={16} className="text-purple-600" /> التنسيق (Styling)
                            </h4>

                            {/* 🟢 NEW: Icon Picker for Bullets */}
                            <div className='mb-3'>
                                <label className='text-[10px] text-slate-500 font-bold block mb-1'>Bullet Icon</label>
                                <IconPicker
                                    value={styles.listIcon || 'CheckCircle'}
                                    onChange={(val: string) => updateStyles({ listIcon: val })}
                                />
                            </div>

                            {/* Icon Color */}
                            <div className='flex items-center justify-between mb-2'>
                                <span className='text-xs font-bold text-slate-500'>Icon Color</span>
                                <input type='color' value={styles.iconColor || '#000000'}
                                    onChange={(e) => updateStyles({ iconColor: e.target.value })}
                                    className='w-6 h-6 rounded cursor-pointer border-none bg-transparent' />
                            </div>

                            {/* Typography */}
                            <TypographyControl styles={styles} onChange={updateStyles} />
                        </div>

                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );
            }

            case 'section':
            case 'row':
                // Section and Row keep their custom layout settings as they are distinct (Padding, Background, etc.)
                return (
                    <div className='flex flex-col gap-6 px-1 pb-10 animate-in fade-in slide-in-from-top-2 duration-300'>
                        {/* 1. LAYOUT SECTION */}
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 flex items-center gap-2 text-slate-800'>
                                <LayoutGrid size={16} className='text-purple-600' /> التخطيط (Layout)
                            </h4>
                            <div className='flex flex-col gap-4'>
                                <SpacingControl
                                    label='Padding (داخلي)'
                                    values={styles}
                                    prefix="padding"
                                    onChange={updateStyles}
                                />
                                <SpacingControl
                                    label='Margin (خارجي)'
                                    values={styles}
                                    prefix="margin"
                                    onChange={updateStyles}
                                />
                            </div>
                        </div>

                        {/* 2. BACKGROUND SECTION */}
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 flex items-center gap-2 text-slate-800'>
                                <Palette size={16} className='text-purple-600' /> الخلفية (Background)
                            </h4>
                            <div className='flex flex-col gap-3'>
                                <div className='flex items-center justify-between bg-slate-50 p-2 rounded border'>
                                    <span className='text-xs font-bold text-slate-600'>Color</span>
                                    <div className='flex items-center gap-2'>
                                        <span className='text-[10px] text-slate-400'>{styles.backgroundColor || 'None'}</span>
                                        <input type='color' value={styles.backgroundColor || '#ffffff'}
                                            onChange={(e) => updateStyles({ backgroundColor: e.target.value })}
                                            className='w-6 h-6 rounded cursor-pointer border-none bg-transparent' />
                                    </div>
                                </div>
                                <div>
                                    <label className='text-[10px] font-bold text-slate-500 mb-1 block'>Image URL</label>
                                    <input type='text' placeholder='https://...'
                                        className='w-full border rounded p-2 text-xs bg-slate-50 focus:bg-white transition'
                                        value={styles.backgroundImage || ''}
                                        onChange={(e) => updateStyles({ backgroundImage: e.target.value })} />
                                </div>
                            </div>
                        </div>

                        {/* 3. DECORATION & 4. VISIBILITY */}
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 flex items-center gap-2 text-slate-800'>
                                <Square size={16} className='text-purple-600' /> الحدود والظلال (Decor)
                            </h4>
                            <BorderControl styles={styles} onChange={updateStyles} />
                            <div className='h-4'></div>
                            <ShadowControl value={styles.boxShadow} onChange={(val: string) => updateStyles({ boxShadow: val })} />
                        </div>
                        <div>
                            <h4 className='font-bold text-sm mb-4 flex items-center gap-2 text-slate-800'>
                                <Monitor size={16} className='text-purple-600' /> الظهور (Visibility)
                            </h4>
                            <VisibilityControl
                                values={{ hideDesktop: styles.hideDesktop, hideMobile: styles.hideMobile }}
                                onChange={updateStyles} />
                        </div>
                    </div>
                );

            // 🅰️ TEXT ELEMENTS
            case 'headline':
            case 'subheadline':
            case 'paragraph':
            case 'text':
                return (
                    <div className='flex flex-col gap-6 px-1 pb-10'>
                        <div className='border-b border-slate-100 pb-5'>
                            <label className='text-[10px] uppercase font-bold text-slate-500 mb-2 block'>
                                المحتوى (Content)
                            </label>
                            <BufferedTextArea
                                id={block.id}
                                value={typeof block.content === 'string' ? block.content : ((block.content as any)?.text || (block.content as any)?.innerText || '')}
                                onCommit={(val) => handleContentChange('text', val)}
                                placeholder="Type your text here..."
                            />
                        </div>

                        {/* Typography & Common Settings */}
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800'>الخط (Typography)</h4>
                            <TypographyControl styles={styles} onChange={updateStyles} />
                        </div>
                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );

            // 🔘 BUTTON SETTINGS
            case 'button':
                return (
                    <div className='flex flex-col gap-6 px-1 pb-10'>

                        {/* 🟢 NEW: Button Label Input */}
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800'>نص الزر (Button Label)</h4>
                            <BufferedInput
                                id={block.id}
                                value={block.content?.text || 'Click Me'}
                                onCommit={(val) => updateElement(block.id, {
                                    content: { ...block.content, text: val }
                                })}
                                className='w-full border rounded p-2 text-sm font-bold focus:ring-2 focus:ring-purple-500 outline-none'
                                placeholder="e.g. Subscribe Now"
                            />
                        </div>

                        {/* Action Settings (URL/Submit) */}
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800'>الإجراء (Action)</h4>
                            <ActionControl element={block} onChange={updateElement} />
                        </div>

                        {/* Typography (for the button text) */}
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800'>الخط (Typography)</h4>
                            <TypographyControl styles={styles} onChange={updateStyles} />
                        </div>

                        {/* Design (Color, Border, Shadow) */}
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800'>المظهر (Design)</h4>
                            <div className='flex items-center justify-between bg-slate-50 p-2 rounded mb-2'>
                                <span className='text-xs font-bold text-slate-600'>Button Color</span>
                                <input type='color' value={styles.backgroundColor || '#7e22ce'}
                                    onChange={(e) => updateStyles({ backgroundColor: e.target.value })}
                                    className='w-6 h-6 rounded border-none cursor-pointer' />
                            </div>
                        </div>

                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );

            case 'image':
            case 'video':
                return (
                    <div className='flex flex-col gap-6 px-1 pb-10 animate-in fade-in slide-in-from-top-2 duration-300'>
                        <MediaSettings block={block} updateBlock={handleUpdate} />
                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );

            case 'input':
            case 'form-input':
                return (
                    <div className='flex flex-col gap-6 px-1 pb-10 animate-in fade-in slide-in-from-top-2 duration-300'>
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800 flex items-center gap-2'>
                                <Type size={16} className='text-purple-600' /> إعدادات الحقل (Field Settings)
                            </h4>

                            {/* Input Type */}
                            <div className='mb-3'>
                                <label className='text-[10px] font-bold text-slate-500 mb-1 block'>Input Type</label>
                                <select
                                    value={block.content?.type || 'text'}
                                    onChange={(e) => updateElement(block.id, { content: { ...block.content, type: e.target.value } })}
                                    className='w-full border rounded p-2 text-xs bg-white focus:ring-1 focus:ring-purple-500'
                                >
                                    <option value='text'>Custom Text</option>
                                    <option value='email'>Email Address</option>
                                    <option value='name'>First Name</option>
                                    <option value='phone'>Phone Number</option>
                                    <option value='password'>Password</option>
                                    <option value='number'>Number</option>
                                </select>
                            </div>

                            {/* Placeholder */}
                            <div className='mb-3'>
                                <label className='text-[10px] font-bold text-slate-500 mb-1 block'>Placeholder Text</label>
                                <BufferedInput
                                    id={block.id}
                                    value={block.content?.placeholder || ''}
                                    onCommit={(val) => updateElement(block.id, { content: { ...block.content, placeholder: val } })}
                                    className='w-full border rounded p-2 text-xs'
                                    placeholder='e.g. Enter your email...'
                                />
                            </div>

                            {/* Required Toggle */}
                            <label className='flex items-center gap-2 cursor-pointer bg-slate-50 p-2 rounded hover:bg-slate-100 transition'>
                                <input
                                    type='checkbox'
                                    checked={block.content?.required || false}
                                    onChange={(e) => updateElement(block.id, { content: { ...block.content, required: e.target.checked } })}
                                    className='accent-purple-600 rounded w-4 h-4'
                                />
                                <span className='text-xs font-bold text-slate-700'>Required Field (مطلوب)</span>
                            </label>
                        </div>

                        {/* Typography */}
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800 flex items-center gap-2'>
                                <Type size={16} className='text-purple-600' /> الخط (Text Style)
                            </h4>
                            <TypographyControl styles={styles} onChange={updateStyles} />
                        </div>

                        {/* Design (Background) */}
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800 flex items-center gap-2'>
                                <Palette size={16} className='text-purple-600' /> المظهر (Appearance)
                            </h4>
                            <div className='flex items-center justify-between bg-slate-50 p-2 rounded mb-2'>
                                <span className='text-xs font-bold text-slate-600'>Background</span>
                                <input type='color' value={styles.backgroundColor || '#ffffff'}
                                    onChange={(e) => updateStyles({ backgroundColor: e.target.value })}
                                    className='w-6 h-6 rounded border-none cursor-pointer bg-transparent' />
                            </div>
                        </div>

                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );

            case 'textarea':
            case 'select':
            case 'checkbox':
            case 'radio':
            case 'form':
                return (
                    <div className='flex flex-col gap-6 px-1 pb-10 animate-in fade-in slide-in-from-top-2 duration-300'>
                        <FormSettings block={block} updateBlock={handleUpdate} />
                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );

            case 'form-container':
                return <div className="p-4 text-xs text-gray-500">حاوية النموذج (إعدادات قريباً)</div>;

            // ⏳ COUNTDOWN
            case 'countdown':
                return (
                    <div className='flex flex-col gap-6 px-1 pb-10 animate-in fade-in slide-in-from-top-2 duration-300'>
                        {/* 🟢 TOP: Core Settings (Date) */}
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800 flex items-center gap-2'>
                                <Clock size={16} className='text-purple-600' /> تاريخ الانتهاء (End Date)
                            </h4>
                            <BufferedInput
                                id={block.id}
                                type='datetime-local'
                                value={(block.content as any)?.date || ''}
                                onCommit={(val) => updateElement(block.id, { content: { ...(block.content as any), date: val } })}
                                className='w-full border rounded p-2 text-xs bg-slate-50 focus:bg-white transition dir-ltr'
                            />
                            <p className='text-[10px] text-slate-400 mt-2'>The timer will count down to this date.</p>
                        </div>

                        {/* 🟢 BOTTOM: Generic Settings */}
                        <div className='border-b border-slate-100 pb-5'>
                            <h4 className='font-bold text-sm mb-4 text-slate-800 flex items-center gap-2'>
                                <Palette size={16} className='text-purple-600' /> التصميم (Design)
                            </h4>
                            <div className='flex items-center justify-between bg-slate-50 p-2 rounded mb-2'>
                                <span className='text-xs font-bold text-slate-500'>Label Color</span>
                                <input type='color' value={styles.color || '#ffffff'} onChange={(e) => updateStyles({ color: e.target.value })} className='w-6 h-6 rounded cursor-pointer border-none bg-transparent' />
                            </div>
                            <div className='flex items-center justify-between bg-slate-50 p-2 rounded'>
                                <span className='text-xs font-bold text-slate-500'>Box Color</span>
                                <input type='color' value={styles.backgroundColor || '#7e22ce'} onChange={(e) => updateStyles({ backgroundColor: e.target.value })} className='w-6 h-6 rounded cursor-pointer border-none bg-transparent' />
                            </div>
                        </div>

                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );

            case 'content-box':
                return (
                    <div className='flex flex-col gap-3 px-1 pb-10'>
                        <div>
                            <label className='font-bold text-xs text-slate-500 block mb-1'>العنوان (Title)</label>
                            <BufferedInput
                                id={block.id}
                                value={(block.content as any)?.title || ''}
                                onCommit={(val) => updateElement(block.id, { content: { ...(block.content as any), title: val } })}
                                className='border p-2 rounded bg-white w-full text-slate-900 border-slate-200 text-sm'
                            />
                        </div>
                        <div>
                            <label className='font-bold text-xs text-slate-500 block mb-1'>النص (Text)</label>
                            <BufferedTextArea
                                id={block.id}
                                value={(block.content as any)?.text || ''}
                                onCommit={(val) => updateElement(block.id, { content: { ...(block.content as any), text: val } })}
                                className='border p-2 rounded bg-white w-full h-24 text-slate-900 border-slate-200 text-sm'
                            />
                        </div>
                        <div className='bg-yellow-50 p-2 text-xs text-yellow-700 rounded'>
                            Tip: Useful for guarantees or highlights.
                        </div>
                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );

            case 'html':
                return (
                    <div className='flex flex-col gap-3 px-1 pb-10'>
                        <div>
                            <label className='font-bold text-xs text-slate-500 block mb-1'>كود HTML (Code)</label>
                            <BufferedTextArea
                                id={block.id}
                                value={typeof block.content === 'string' ? block.content : ''}
                                onCommit={(val) => updateElement(block.id, { content: val })}
                                className='border p-2 rounded bg-slate-900 text-green-400 font-mono w-full h-48 text-xs'
                                placeholder='<div>...</div>'
                            />
                        </div>
                        <p className='text-[10px] text-red-500'>Warning: Invalid HTML can break the layout.</p>
                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );

            case 'faq': {
                const items = Array.isArray(block.content) ? block.content : [{ q: 'Question?', a: 'Answer' }];
                const updateFaq = (idx: number, key: string, val: string) => {
                    const newItems = [...items];
                    newItems[idx] = { ...newItems[idx], [key]: val };
                    updateElement(block.id, { content: newItems });
                };
                const addFaq = () => updateElement(block.id, { content: [...items, { q: 'New Q', a: 'New A' }] });
                const removeFaq = (idx: number) => updateElement(block.id, { content: items.filter((_: any, i: number) => i !== idx) });

                return (
                    <div className="flex flex-col gap-4 px-1 pb-10">
                        <label className='font-bold text-xs text-slate-500'>الأسئلة والأجوبة</label>
                        {items.map((item: any, i: number) => (
                            <div key={i} className="flex flex-col gap-2 p-3 border rounded bg-slate-50 relative group">
                                <button onClick={() => removeFaq(i)} className="absolute top-2 left-2 text-slate-400 hover:text-red-500"><Trash2 size={14} /></button>
                                <BufferedInput
                                    id={`${block.id}-q-${i}`}
                                    value={item.q}
                                    onCommit={(val) => updateFaq(i, 'q', val)}
                                    className="border p-1.5 rounded text-sm w-full font-bold"
                                />
                                <BufferedTextArea
                                    id={`${block.id}-a-${i}`}
                                    value={item.a}
                                    onCommit={(val) => updateFaq(i, 'a', val)}
                                    className="border p-1.5 rounded text-sm w-full h-16"
                                />
                            </div>
                        ))}
                        <button onClick={addFaq} className="w-full py-2 bg-purple-100 text-purple-700 font-bold rounded text-sm">+ سؤال جديد</button>
                        <CommonSettings styles={styles} onChange={updateStyles} />
                    </div>
                );
            }

            default:
                return null;
        }
    };

    return (
        <div className="h-full flex flex-col bg-white overflow-hidden text-right select-none animate-in slide-in-from-right duration-300">
            {/* Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 sticky top-0 z-10">
                <div className="flex items-center gap-3">
                    <button onClick={onClose} className="p-1 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
                        <ArrowRight size={18} />
                    </button>
                    <div>
                        <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
                            {headerInfo.icon}
                            {headerInfo.label}
                        </h3>
                        <p className="text-[10px] text-slate-400">{headerInfo.sub}</p>
                    </div>
                </div>
                {onDelete && (
                    <button onClick={onDelete} className="text-red-500 p-2 hover:bg-red-50 rounded-full transition flex items-center gap-1 text-xs font-bold" title="Delete">
                        <Trash2 size={14} />
                        حذف
                    </button>
                )}
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 custom-scrollbar pb-20">
                {isFullyControlled ? (
                    renderSpecificSettings()
                ) : (
                    <>
                        {/* Fallback for unknown elements */}
                        <CommonSettings
                            styles={block.style || {}}
                            onChange={(s: any) => handleUpdate({ style: { ...block.style, ...s } })}
                        />
                        <div className="my-6 border-t border-slate-100"></div>
                        {renderSpecificSettings()}
                    </>
                )}
            </div>

            <div className="p-3 border-t bg-slate-50 text-[10px] text-center text-slate-400">
                ID: {element.id}
            </div>
        </div>
    );
};
