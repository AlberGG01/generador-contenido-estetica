'use client';

import { useCallback, useState } from 'react';

interface ImageUploaderProps {
    label: string;
    value: string | null;
    onChange: (base64: string | null) => void;
    required?: boolean;
}

export function ImageUploader({ label, value, onChange, required = false }: ImageUploaderProps) {
    const [isDragging, setIsDragging] = useState(false);

    const handleFile = useCallback((file: File) => {
        if (!file.type.startsWith('image/')) {
            alert('Por favor, sube una imagen válida');
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            const base64 = reader.result as string;
            onChange(base64);
        };
        reader.readAsDataURL(file);
    }, [onChange]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    }, [handleFile]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback(() => {
        setIsDragging(false);
    }, []);

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) handleFile(file);
    }, [handleFile]);

    const handleRemove = useCallback(() => {
        onChange(null);
    }, [onChange]);

    return (
        <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-600">
                {label} {required && <span className="text-pink-500">*</span>}
            </label>

            {value ? (
                <div className="relative group rounded-xl overflow-hidden border-2 border-purple-200 bg-purple-50">
                    <img
                        src={value}
                        alt={label}
                        className="w-full h-32 object-cover"
                    />
                    <button
                        type="button"
                        onClick={handleRemove}
                        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-pink-500 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-pink-600 flex items-center justify-center text-sm font-bold"
                    >
                        ×
                    </button>
                </div>
            ) : (
                <label
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`flex flex-col items-center justify-center gap-2 p-6 rounded-xl border-2 border-dashed cursor-pointer transition-all ${isDragging
                            ? 'border-purple-500 bg-purple-100'
                            : 'border-purple-200 bg-purple-50 hover:border-purple-400 hover:bg-purple-100'
                        }`}
                >
                    <div className={`p-3 rounded-full transition-colors ${isDragging ? 'bg-purple-200' : 'bg-purple-100'
                        }`}>
                        <svg className="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <div className="text-center">
                        <p className="text-sm text-gray-600">
                            Arrastra o <span className="text-purple-500 font-medium">haz clic</span>
                        </p>
                        <p className="text-xs text-gray-400 mt-1">PNG, JPG hasta 10MB</p>
                    </div>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleInputChange}
                        className="hidden"
                    />
                </label>
            )}
        </div>
    );
}
