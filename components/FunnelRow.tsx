'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MoreVertical, Edit, Trash2, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
// FIX: Using your relative import path
import { Funnel } from '../funnelTypes'; 
import { deleteFunnel } from '@/actions/funnel-actions';
import { toast } from 'sonner';

interface FunnelRowProps {
  funnel: Funnel;
  onRefresh: () => void;
  selected?: boolean;
  onToggleSelect?: () => void;
}

export default function FunnelRow({ funnel, onRefresh, selected, onToggleSelect }: FunnelRowProps) {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRowClick = () => {
    router.push(`/funnels/${funnel.id}/editor`);
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsMenuOpen(false);
    
    // CONFIRMATION POPUP
    if (confirm('⚠️ هل أنت متأكد من حذف هذا القمع؟\nسيتم حذف جميع الصفحات المرتبطة به.')) {
      try {
        await deleteFunnel(funnel.id);
        toast.success('تم حذف القمع');
        onRefresh(); // Refresh the list
      } catch (error) {
        console.error(error);
        toast.error('فشل الحذف');
      }
    }
  };

  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="group border-b border-gray-100 hover:bg-violet-50 transition-colors cursor-pointer"
      onClick={handleRowClick}
    >
      {/* Name & Domain */}
      <td className="py-4 px-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-violet-100 flex items-center justify-center text-violet-600 font-bold group-hover:bg-violet-600 group-hover:text-white transition-all">
            {funnel.name ? funnel.name.substring(0, 2).toUpperCase() : 'FU'}
          </div>
          <div>
            <h4 className="font-bold text-gray-900 group-hover:text-violet-600 text-lg">
              {funnel.name}
            </h4>
            <span className="text-xs text-gray-500 dir-ltr block text-right">
              {funnel.domain || 'No domain'}
            </span>
          </div>
        </div>
      </td>

      {/* Status */}
      <td className="py-4 px-4 text-center">
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${
          funnel.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
        }`}>
          {funnel.status === 'active' ? 'نشط' : 'مسودة'}
        </span>
      </td>

      <td className="hidden md:table-cell text-center text-gray-500">{funnel.stepsCount || 0} خطوات</td>
      
      {/* ACTIONS MENU (The important part) */}
      <td className="py-4 px-4 relative">
        <div ref={menuRef} className="flex justify-end">
          <button
            onClick={(e) => { e.stopPropagation(); setIsMenuOpen(!isMenuOpen); }}
            className="p-2 text-gray-400 hover:text-violet-600 rounded-full hover:bg-gray-100"
          >
            <MoreVertical size={20} />
          </button>

          {isMenuOpen && (
            <div className="absolute left-8 top-10 w-48 bg-white shadow-xl border border-gray-100 z-50 rounded-xl p-1 overflow-hidden">
              <button
                onClick={handleRowClick}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50 text-right"
              >
                <Edit size={16} className="text-violet-500" /> تعديل التصميم
              </button>
              <div className="h-px bg-gray-100 my-1"></div>
              {/* DELETE BUTTON */}
              <button
                onClick={handleDelete}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 text-right"
              >
                <Trash2 size={16} /> حذف القمع
              </button>
            </div>
          )}
        </div>
      </td>
    </motion.tr>
  );
}