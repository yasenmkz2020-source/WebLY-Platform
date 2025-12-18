
import React from 'react';
import { FunnelSection, FunnelTemplate, FunnelBlock } from '../types';
import { motion } from 'framer-motion';
import { Check, Star, Lock, CreditCard, ChevronDown, Zap, LayoutGrid, Smartphone, Box, GripVertical, Move, Play } from 'lucide-react';
import { HtmlEmbedBlock } from './blocks/HtmlEmbedBlock';
import { FormInputBlock } from './blocks/FormInputBlock';
import { ButtonBlock } from './blocks/ButtonBlock';
import { FileDownloadBlock } from './blocks/FileDownloadBlock';
import { UpsellBlock } from './blocks/UpsellBlock';

interface Props {
   section: FunnelSection;
   brandColor: string;
   template: FunnelTemplate;
   isActive: boolean;
   onUpdate: (sectionId: string, content: any) => void;
   onClick: () => void;
   dragHandleProps?: any;
}

// --- UTILS & EDITABLE ---

const Editable: React.FC<{
   value?: string;
   onChange: (val: string) => void;
   className?: string;
   tagName?: React.ElementType;
   placeholder?: string;
   style?: React.CSSProperties;
}> = ({ value, onChange, className = "", tagName: Tag = 'div', placeholder, style }) => {
   return (
      <Tag
         className={`outline-none border border-transparent hover:border-dashed hover:border-gray-400 focus:border-blue-500 rounded-sm transition-all cursor-text empty:before:content-[attr(data-placeholder)] empty:before:text-gray-400 ${className}`}
         contentEditable
         suppressContentEditableWarning
         data-placeholder={placeholder}
         style={style}
         onBlur={(e: React.FocusEvent<HTMLElement>) => {
            const txt = e.currentTarget.textContent;
            if (txt !== value) onChange(txt || "");
         }}
         onClick={(e: React.MouseEvent) => e.stopPropagation()}
      >
         {value}
      </Tag>
   );
};

// --- STYLE HELPERS ---

const getPaddingClass = (size: string) => {
   switch (size) {
      case 'sm': return 'py-8';
      case 'md': return 'py-16';
      case 'lg': return 'py-24';
      case 'xl': return 'py-32';
      default: return 'py-20';
   }
};

const getAnimationVariant = (type?: string) => {
   switch (type) {
      case 'slide-up': return { hidden: { opacity: 0, y: 50 }, visible: { opacity: 1, y: 0 } };
      case 'slide-in-right': return { hidden: { opacity: 0, x: 50 }, visible: { opacity: 1, x: 0 } };
      case 'zoom': return { hidden: { opacity: 0, scale: 0.9 }, visible: { opacity: 1, scale: 1 } };
      case 'fade': default: return { hidden: { opacity: 0 }, visible: { opacity: 1 } };
   }
};

// --- COMPONENTS ---

const SectionWrapper: React.FC<Props & { children: React.ReactNode }> = ({ children, section, isActive, onClick, dragHandleProps }) => {
   const { style, animation } = section;

   return (
      <div
         onClick={onClick}
         className={`relative group transition-all duration-200 border-2 ${isActive ? 'border-violet-500 z-10' : 'border-transparent hover:border-gray-300'}`}
         style={{ backgroundColor: style.backgroundColor }}
      >
         {/* Selection/Drag Overlay */}
         {isActive && (
            <div className="absolute top-0 right-0 -mt-3 -mr-3 bg-violet-600 text-white text-xs px-2 py-1 rounded shadow-sm z-50 pointer-events-none">
               نشط
            </div>
         )}
         {/* Drag Handle */}
         <div
            {...dragHandleProps}
            className="absolute left-2 top-1/2 -translate-y-1/2 cursor-move p-2 text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity z-50 bg-white/50 backdrop-blur rounded shadow-sm"
            title="سحب لترتيب القسم"
         >
            <GripVertical size={20} />
         </div>

         <motion.div
            className={`${getPaddingClass(style.paddingY)} px-6`}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={getAnimationVariant(animation?.type)}
            transition={{ duration: 0.6 }}
         >
            <div className={`max-w-6xl mx-auto ${style.textAlign === 'center' ? 'text-center' : style.textAlign === 'right' ? 'text-right' : 'text-left'}`}>
               {children}
            </div>
         </motion.div>
      </div>
   );
}

const RenderBlock: React.FC<{ block: FunnelBlock }> = ({ block }) => {
   const style = block.style as any;
   switch (block.type) {
      case 'text':
      case 'paragraph':
         return <p className={`text-${block.content?.align || 'center'} whitespace-pre-wrap`} style={style}>{block.content?.text}</p>;
      case 'headline':
         return <h2 className={`text-${block.content?.align || 'center'}`} style={style}>{block.content?.text}</h2>;
      case 'button':
         return <div className={`text-${block.content?.align || 'center'}`}><ButtonBlock block={block} /></div>;
      case 'image':
         return <div className={`text-${block.content?.align || 'center'}`}><img src={block.content.url} className="max-w-full h-auto inline-block" style={style} alt="" /></div>;
      case 'video':
         return (
            <div className={`text-${block.content?.align || 'center'}`} style={style}>
               <div className="bg-gray-900 text-white rounded-lg flex items-center justify-center h-48 md:h-64 relative overflow-hidden">
                  {/* Simplified Video Render */}
                  <Play size={48} className="opacity-50" />
               </div>
            </div>
         );
      case 'countdown':
         const timerStyle = block.content.timerStyle || 'classic';
         const timerSample = { days: '01', hours: '12', mins: '45', secs: '19' };

         if (timerStyle === 'circular') {
            return (
               <div className={`flex items-center justify-center gap-6 text-${block.content?.align || 'center'}`} style={style}>
                  {['Days', 'Hours', 'Minutes', 'Seconds'].map((label, i) => (
                     <div key={i} className="flex flex-col items-center">
                        <div className="w-20 h-20 rounded-full border-4 border-current flex items-center justify-center text-xl font-bold relative" style={{ borderColor: block.style?.borderColor || style.color }}>
                           {Object.values(timerSample)[i]}
                           <div className="absolute inset-0 rounded-full border-4 border-gray-200/20" style={{ clipPath: 'inset(0 50% 0 0)' }}></div>
                        </div>
                        <span className="text-[10px] uppercase mt-2 opacity-70">{label}</span>
                     </div>
                  ))}
               </div>
            );
         }

         if (timerStyle === 'minimal') {
            return (
               <div className={`text-${block.content?.align || 'center'} font-mono text-3xl font-bold tracking-widest`} style={style}>
                  {timerSample.days}d : {timerSample.hours}h : {timerSample.mins}m : {timerSample.secs}s
               </div>
            );
         }

         // Classic
         return (
            <div className="flex items-center justify-center gap-4 text-2xl font-mono font-bold py-4 dir-ltr" style={style}>
               {['01', '12', '45', '19'].map((t, i) => (
                  <div key={i} className="flex flex-col items-center">
                     <span className="p-3 bg-white/10 rounded-lg backdrop-blur mb-1 border border-white/20">{t}</span>
                     <span className="text-[10px] uppercase opacity-50">{['Days', 'Hrs', 'Min', 'Sec'][i]}</span>
                  </div>
               ))}
            </div>
         );
      case 'html-embed': return <HtmlEmbedBlock code={block.content.code || ''} style={style} />;
      case 'upsell-block': return <UpsellBlock block={block} />;
      case 'file':
      case 'pdf': return <FileDownloadBlock block={block} />;
      case 'input':
      case 'textarea':
      case 'select':
      case 'checkbox': return <FormInputBlock block={block} />;
      case 'divider': return <hr style={style} />;
      case 'spacer': return <div style={style}></div>;
      default: return null;
   }
};

const GenericSection: React.FC<Props> = ({ section, onUpdate, ...wrapperProps }) => {
   return (
      <SectionWrapper section={section} onUpdate={onUpdate} {...wrapperProps}>
         <div className="space-y-4">
            {section.blocks?.map(block => (
               <RenderBlock key={block.id} block={block} />
            ))}
            {(!section.blocks || section.blocks.length === 0) && (
               <div className="p-8 border-2 border-dashed border-gray-300 rounded text-center text-gray-400">
                  قسم فارغ (اسحب العناصر هنا)
               </div>
            )}
         </div>
      </SectionWrapper>
   );
};

const Hero: React.FC<Props> = ({ section, onUpdate, ...wrapperProps }) => {
   const { content, style } = section;
   return (
      <SectionWrapper section={section} onUpdate={onUpdate} {...wrapperProps}>
         <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className={style.textAlign === 'center' ? 'md:col-span-2' : ''}>
               <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight" style={{ color: style.textColor }}>
                  <Editable value={content.headline} onChange={v => onUpdate(section.id, { ...content, headline: v })} />
               </h1>
               <p className="text-xl mb-8 opacity-90" style={{ color: style.textColor }}>
                  <Editable value={content.subheadline} onChange={v => onUpdate(section.id, { ...content, subheadline: v })} />
               </p>
               <div className="flex gap-4 justify-center md:justify-start">
                  <button
                     style={{ backgroundColor: style.accentColor || '#7c3aed', color: '#fff' }}
                     className="px-8 py-4 rounded-lg font-bold shadow-lg hover:brightness-110 transition-all transform hover:-translate-y-1"
                  >
                     <Editable tagName="span" value={content.buttonText || "ابدأ الآن"} onChange={v => onUpdate(section.id, { ...content, buttonText: v })} />
                  </button>
               </div>
            </div>
            {style.textAlign !== 'center' && (
               <div className="relative">
                  <div className="aspect-square bg-gray-200/20 rounded-2xl border-2 border-dashed border-gray-400/30 flex items-center justify-center">
                     <Box size={64} className="opacity-50" style={{ color: style.textColor }} />
                  </div>
               </div>
            )}
         </div>
      </SectionWrapper>
   );
};

const Features: React.FC<Props> = ({ section, onUpdate, ...wrapperProps }) => {
   const { content, style } = section;
   return (
      <SectionWrapper section={section} onUpdate={onUpdate} {...wrapperProps}>
         <div className="mb-16">
            <h2 className="text-3xl font-bold mb-4" style={{ color: style.textColor }}>
               <Editable value={content.headline} onChange={v => onUpdate(section.id, { ...content, headline: v })} />
            </h2>
            <p className="text-lg opacity-80 max-w-2xl mx-auto" style={{ color: style.textColor }}>
               <Editable value={content.subheadline} onChange={v => onUpdate(section.id, { ...content, subheadline: v })} />
            </p>
         </div>
         <div className="grid md:grid-cols-3 gap-8">
            {content.items?.map((item, idx) => (
               <div key={idx} className="p-6 rounded-xl border border-gray-100 shadow-sm bg-white/5">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center mb-4" style={{ backgroundColor: style.accentColor + '20' }}>
                     <Zap size={24} style={{ color: style.accentColor }} />
                  </div>
                  <h3 className="text-xl font-bold mb-2" style={{ color: style.textColor }}>
                     <Editable value={item.title} onChange={v => {
                        const newItems = [...(content.items || [])];
                        newItems[idx] = { ...item, title: v };
                        onUpdate(section.id, { ...content, items: newItems });
                     }} />
                  </h3>
                  <p className="opacity-70" style={{ color: style.textColor }}>
                     <Editable value={item.description} onChange={v => {
                        const newItems = [...(content.items || [])];
                        newItems[idx] = { ...item, description: v };
                        onUpdate(section.id, { ...content, items: newItems });
                     }} />
                  </p>
               </div>
            ))}
         </div>
      </SectionWrapper>
   );
};

const CheckoutForm: React.FC<Props> = ({ section, onUpdate, ...wrapperProps }) => {
   const { content, style } = section;
   return (
      <SectionWrapper section={section} onUpdate={onUpdate} {...wrapperProps}>
         <div className="grid lg:grid-cols-12 gap-12 text-right">
            <div className="lg:col-span-7">
               <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                  <h3 className="text-xl font-bold text-gray-900 mb-6 border-b pb-4">بيانات العميل</h3>
                  <div className="space-y-4">
                     <input className="w-full p-3 border rounded bg-gray-50" placeholder="الاسم الكامل" />
                     <input className="w-full p-3 border rounded bg-gray-50" placeholder="البريد الإلكتروني" />
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 mt-8 mb-6 border-b pb-4">الدفع الآمن</h3>
                  <div className="space-y-4">
                     <div className="p-4 border rounded bg-blue-50/50 flex items-center justify-between cursor-pointer ring-1 ring-blue-500">
                        <div className="flex items-center gap-3">
                           <div className="w-4 h-4 rounded-full bg-blue-600 border border-white shadow"></div>
                           <span className="font-bold text-gray-800">بطاقة ائتمان</span>
                        </div>
                        <CreditCard size={20} className="text-gray-500" />
                     </div>
                     <input className="w-full p-3 border rounded" placeholder="رقم البطاقة" />
                     <div className="grid grid-cols-2 gap-4">
                        <input className="p-3 border rounded" placeholder="MM/YY" />
                        <input className="p-3 border rounded" placeholder="CVC" />
                     </div>
                  </div>

                  <button
                     style={{ backgroundColor: style.accentColor || '#10B981', color: 'white' }}
                     className="w-full mt-8 py-4 rounded-lg font-bold text-lg shadow hover:opacity-90 transition flex items-center justify-center gap-2"
                  >
                     <Lock size={18} /> إتمام الطلب - {content.currency}{content.price}
                  </button>
               </div>
            </div>
            <div className="lg:col-span-5">
               <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 sticky top-4">
                  <h3 className="font-bold text-gray-900 mb-4">ملخص الطلب</h3>
                  <div className="flex justify-between items-center py-4 border-b border-gray-200">
                     <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-200 rounded"></div>
                        <span className="text-gray-700">{content.headline || "المنتج الأساسي"}</span>
                     </div>
                     <span className="font-bold">{content.currency}{content.price}</span>
                  </div>

                  {/* Bump Offer */}
                  <div className="mt-6 p-4 bg-yellow-50 border-2 border-dashed border-yellow-200 rounded-lg">
                     <div className="flex gap-3 items-start">
                        <input type="checkbox" className="mt-1 w-5 h-5 accent-yellow-600" />
                        <div>
                           <span className="font-bold text-red-600 text-sm uppercase">عرض خاص!</span>
                           <p className="text-sm text-gray-700 mt-1 leading-snug">
                              {content.bumpOfferLabel || "أضف الكتاب الصوتي الآن"} فقط بـ {content.currency}{content.bumpOfferPrice}
                           </p>
                        </div>
                     </div>
                  </div>

                  <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-200 text-xl font-bold text-gray-900">
                     <span>الإجمالي</span>
                     <span>{content.currency}{content.price}</span>
                  </div>
               </div>
            </div>
         </div>
      </SectionWrapper>
   );
};

const Testimonials: React.FC<Props> = ({ section, onUpdate, ...wrapperProps }) => {
   const { content, style } = section;
   return (
      <SectionWrapper section={section} onUpdate={onUpdate} {...wrapperProps}>
         <h2 className="text-3xl font-bold mb-12 text-center" style={{ color: style.textColor }}>
            <Editable value={content.headline || "آراء العملاء"} onChange={v => onUpdate(section.id, { ...content, headline: v })} />
         </h2>
         <div className="grid md:grid-cols-3 gap-8">
            {content.items?.map((item, idx) => (
               <div key={idx} className="p-6 rounded-xl bg-white/5 border border-white/10 shadow-sm relative">
                  <div className="flex gap-1 mb-4 text-yellow-400">
                     {[1, 2, 3, 4, 5].map(i => <Star key={i} size={14} fill="currentColor" />)}
                  </div>
                  <p className="mb-6 italic opacity-80" style={{ color: style.textColor }}>
                     <Editable value={item.description} onChange={v => {
                        const newItems = [...(content.items || [])];
                        newItems[idx] = { ...item, description: v };
                        onUpdate(section.id, { ...content, items: newItems });
                     }} />
                  </p>
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-full bg-gray-300"></div>
                     <span className="font-bold text-sm" style={{ color: style.textColor }}>{item.title}</span>
                  </div>
               </div>
            ))}
         </div>
      </SectionWrapper>
   );
};

const FAQ: React.FC<Props> = ({ section, onUpdate, ...wrapperProps }) => {
   const { content, style } = section;
   return (
      <SectionWrapper section={section} onUpdate={onUpdate} {...wrapperProps}>
         <h2 className="text-2xl font-bold mb-10 text-center" style={{ color: style.textColor }}>
            <Editable value={content.headline || "الأسئلة الشائعة"} onChange={v => onUpdate(section.id, { ...content, headline: v })} />
         </h2>
         <div className="max-w-3xl mx-auto space-y-4">
            {content.items?.map((item, idx) => (
               <div key={idx} className="border border-gray-200 rounded-lg p-4 bg-white/50 backdrop-blur-sm">
                  <h3 className="font-bold mb-2 flex justify-between cursor-pointer" style={{ color: style.textColor }}>
                     <Editable value={item.title} onChange={v => {
                        const n = [...(content.items || [])]; n[idx] = { ...item, title: v }; onUpdate(section.id, { ...content, items: n });
                     }} />
                     <ChevronDown size={16} />
                  </h3>
                  <p className="text-sm opacity-70" style={{ color: style.textColor }}>
                     <Editable value={item.description} onChange={v => {
                        const n = [...(content.items || [])]; n[idx] = { ...item, description: v }; onUpdate(section.id, { ...content, items: n });
                     }} />
                  </p>
               </div>
            ))}
         </div>
      </SectionWrapper>
   );
};

// ... Mappers for other components
const UpsellOffer: React.FC<Props> = ({ section, onUpdate, ...wrapperProps }) => {
   const { content, style } = section;
   return (
      <SectionWrapper section={section} onUpdate={onUpdate} {...wrapperProps}>
         <div className="text-center max-w-2xl mx-auto">
            <div className="inline-block bg-red-100 text-red-600 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4">عرض لمرة واحدة</div>
            <h2 className="text-3xl font-bold mb-4" style={{ color: style.textColor }}>
               <Editable value={content.headline} onChange={v => onUpdate(section.id, { ...content, headline: v })} />
            </h2>
            <div className="p-8 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/50 my-8">
               <p className="text-xl font-bold text-green-600 mb-2">وفر 50% الآن</p>
               <button style={{ backgroundColor: style.accentColor }} className="w-full py-4 text-white font-bold rounded-lg shadow-lg">
                  نعم! أضف العرض
               </button>
            </div>
            <button className="text-gray-400 text-sm hover:underline">لا شكراً، لا أريد هذا العرض</button>
         </div>
      </SectionWrapper>
   )
}

const ComponentMap: Record<string, React.FC<Props>> = {
   hero: Hero,
   features: Features,
   testimonials: Testimonials,
   checkout_form: CheckoutForm,
   upsell_offer: UpsellOffer,
   faq: FAQ,
   cta: Hero,
   order_summary: () => null,
   comparison: Features, // Fallback
   generic: GenericSection,
   product_showcase: Features, // Fallback
};

export const FunnelRenderer: React.FC<Props> = (props) => {
   const Component = ComponentMap[props.section.type];
   if (!Component) return <div className="p-4 text-red-500 border border-red-300 bg-red-50 rounded">مكون غير معروف: {props.section.type}</div>;
   return <Component {...props} />;
};
