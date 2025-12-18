import React from 'react';
import { FunnelBlock } from '../../types';
import { FileText, Download } from 'lucide-react';

interface FileDownloadBlockProps {
    block: FunnelBlock;
}

export const FileDownloadBlock: React.FC<FileDownloadBlockProps> = ({ block }) => {
    const { text, fileUrl, fileName, fileSize } = block.content;
    const style = block.style as any;

    return (
        <div className="w-full flex justify-center">
            <div
                className="flex items-center gap-4 p-4 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 transition-colors cursor-pointer group min-w-[300px]"
                style={style}
            >
                <div className="w-12 h-12 bg-red-100 text-red-600 rounded-lg flex items-center justify-center shrink-0">
                    <FileText size={24} />
                </div>

                <div className="flex-1 text-right min-w-0">
                    <h4 className="font-bold text-gray-900 truncate">{text || 'تحميل الملف'}</h4>
                    <p className="text-xs text-gray-500 flex items-center gap-2">
                        {fileName || 'document.pdf'}
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        {fileSize || '2.5 MB'}
                    </p>
                </div>

                <div className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-400 group-hover:text-violet-600 group-hover:border-violet-600 transition-all">
                    <Download size={20} />
                </div>
            </div>
        </div>
    );
};
