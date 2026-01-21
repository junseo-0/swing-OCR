import React, { useRef, useState } from 'react';
import { Upload } from 'lucide-react';

const FileUpload = ({ onUpload, isLoading }) => {
    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            onUpload(file);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) {
            onUpload(file);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    return (
        <div
            className={`
                relative group cursor-pointer transition-all duration-300 w-full min-h-[320px] 
                rounded-[2rem] border-2 border-dashed flex flex-col items-center justify-center text-center p-10
                ${isDragging ? 'border-indigo-400 bg-indigo-50/50 scale-[1.01]' : 'border-indigo-200 bg-white hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-100'}
            `}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onClick={() => fileInputRef.current.click()}
        >
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".pdf"
                className="hidden"
                id="dropzone-file"
            />

            {/* Icon Container */}
            <div className={`
                w-20 h-20 rounded-[1.5rem] bg-indigo-50 flex items-center justify-center text-indigo-400 mb-6 transition-transform duration-300
                ${isDragging ? 'scale-110' : 'group-hover:scale-110'}
            `}>
                <Upload size={32} strokeWidth={2} />
            </div>

            {/* Texts */}
            <h3 className="text-xl font-bold text-gray-900 mb-2">
                PDF 파일을 여기에 놓으세요
            </h3>
            <p className="text-gray-400 mb-8 font-medium">
                또는 아래 버튼을 눌러 파일을 선택하세요
            </p>

            {/* Button - Dark Navy */}
            <button
                onClick={(e) => { e.stopPropagation(); fileInputRef.current.click(); }}
                disabled={isLoading}
                className="px-8 py-3 bg-[#0f172a] hover:bg-[#1e293b] text-white text-sm font-bold rounded-xl shadow-lg shadow-gray-200 transition-all duration-200 hover:shadow-xl active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
            >
                파일 선택
            </button>

            {/* Hidden hint for drag and drop */}
            {isDragging && (
                <div className="absolute inset-4 rounded-[1.5rem] border-2 border-indigo-400 border-dashed pointer-events-none animate-pulse"></div>
            )}
        </div>
    );
};

export default FileUpload;
