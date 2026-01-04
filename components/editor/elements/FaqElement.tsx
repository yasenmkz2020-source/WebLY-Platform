import { FunnelBlock } from '../../types';

export const FaqElement = ({ block }: { block: FunnelBlock }) => {
    const { content, style } = block;
    const items = Array.isArray(content) ? content : [
        { q: 'هل هذا المنتج مشمول بالضمان؟', a: 'نعم، نوفر ضمان استرجاع كامل المبلغ خلال 30 يوماً.' },
        { q: 'كيف يمكنني التواصل معكم؟', a: 'يمكنك التواصل عبر البريد الإلكتروني أو واتساب.' }
    ];

    return (
        <div className='flex flex-col gap-3 w-full' style={style}>
            {items.map((item: any, i: number) => (
                <details key={i} className='bg-white border border-slate-200 rounded-md p-4 group cursor-pointer hover:border-purple-300 transition-colors'>
                    <summary className='font-bold text-slate-800 list-none flex justify-between items-center outline-none'>
                        <span>{item.q}</span>
                        <span className='text-slate-400 text-xs transition-transform group-open:rotate-180'>▼</span>
                    </summary>
                    <p className='mt-3 text-slate-600 text-sm leading-relaxed border-t border-slate-100 pt-2'>{item.a}</p>
                </details>
            ))}
        </div>
    );
};
