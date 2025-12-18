import React from 'react';
import { FunnelBlock } from '../../types';

interface FormInputBlockProps {
    block: FunnelBlock;
}

export const FormInputBlock: React.FC<FormInputBlockProps> = ({ block }) => {
    const { label, placeholder, inputType, required, options } = block.content;
    const style = block.style as any;

    if (inputType === 'checkbox' || inputType === 'radio') {
        return (
            <div className="flex items-center gap-3 p-2" style={style}>
                <input
                    type={inputType}
                    className="w-5 h-5 text-violet-600 focus:ring-violet-500 rounded border-gray-300 pointer-events-none"
                    checked={false}
                    readOnly
                />
                <label className="text-gray-700 font-medium select-none">
                    {label || 'Label Text'} {required && <span className="text-red-500">*</span>}
                </label>
            </div>
        );
    }

    return (
        <div className="w-full" style={style}>
            {label && (
                <label className="block text-sm font-bold mb-2 text-gray-700">
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}

            {inputType === 'textarea' ? (
                <textarea
                    placeholder={placeholder}
                    className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-violet-500 outline-none resize-none min-h-[100px]"
                    readOnly
                />
            ) : inputType === 'select' ? (
                <div className="relative">
                    <select className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-violet-500 outline-none appearance-none pointer-events-none text-gray-500">
                        <option>{placeholder || 'Select an option'}</option>
                        {options?.map((opt: string, i: number) => <option key={i}>{opt}</option>)}
                    </select>
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-gray-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </div>
                </div>
            ) : (
                <input
                    type={inputType || 'text'}
                    placeholder={placeholder}
                    className="w-full p-3 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-violet-500 outline-none"
                    readOnly
                />
            )}
        </div>
    );
};
