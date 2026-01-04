import React from 'react';

export const ContentBoxElement = ({ block }: { block: any }) => {
    const { content, style } = block;
    return (
        <div
            className='p-6 border-2 border-dashed border-purple-200 bg-purple-50 rounded-lg text-center w-full'
            style={style}
        >
            <h3 className='font-bold text-purple-900 mb-2 text-xl'>{content?.title || 'عنوان مميز'}</h3>
            <p className='text-purple-700 leading-relaxed'>{content?.text || 'هذا صندوق محتوى مميز لإبراز المعلومات المهمة أو الضمانات للعميل.'}</p>
        </div>
    );
};
