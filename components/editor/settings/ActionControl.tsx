import React from 'react';
import { Link, Send, Download } from 'lucide-react';

export const ActionControl = ({ element, onChange }: any) => {
    // Map style property correctly
    const { content = {}, style = {} } = element;

    const updateContent = (key: string, val: any) => onChange(element.id, { content: { ...content, [key]: val } });

    // Using 'style' key for updates
    const updateStyles = (key: string, val: any) => onChange(element.id, { style: { ...style, [key]: val } });

    return (
        <div className="flex flex-col gap-4">
            {/* Action Type */}
            <div>
                <label className='text-[10px] font-bold text-slate-500 mb-1 block'>Action</label>
                <select value={content.action || 'url'}
                    onChange={(e) => updateContent('action', e.target.value)}
                    className='w-full border rounded p-2 text-xs bg-white focus:ring-2 focus:ring-purple-500 outline-none'>
                    <option value='url'>Open URL (رابط خارجي)</option>
                    <option value='submit'>Submit Form (إرسال النموذج)</option>
                    <option value='next'>Next Step (الخطوة التالية)</option>
                    <option value='download'>Download File (تحميل ملف)</option>
                </select>
            </div>

            {/* Conditional URL Input */}
            {content.action === 'url' && (
                <div className='flex items-center border rounded bg-slate-50 p-2 focus-within:ring-2 focus-within:ring-purple-500'>
                    <Link size={14} className='text-slate-400 mr-2' />
                    <input type='text' placeholder='https://example.com'
                        value={content.url || ''}
                        onChange={(e) => updateContent('url', e.target.value)}
                        className='w-full bg-transparent text-xs outline-none' />
                </div>
            )}

            {/* Full Width Toggle */}
            <label className='flex items-center gap-2 cursor-pointer border p-2 rounded hover:bg-slate-50 select-none'>
                <input type='checkbox'
                    checked={style.width === '100%'}
                    onChange={(e) => updateStyles('width', e.target.checked ? '100%' : 'auto')}
                    className='rounded text-purple-600 focus:ring-purple-500'
                />
                <span className='text-xs font-bold text-slate-700'>Full Width (عريض)</span>
            </label>
        </div>
    );
};
