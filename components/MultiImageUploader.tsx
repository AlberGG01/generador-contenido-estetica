'use client';

import { useCallback, useState } from 'react';

interface MultiImageUploaderProps {
    label: string;
    values: string[];
    onChange: (base64Array: string[]) => void;
    maxImages?: number;
    required?: boolean;
}

export function MultiImageUploader({
    label,
    values,
    onChange,
    maxImages = 4,
    required = false
}: MultiImageUploaderProps) {
    const [isDragging, setIsDragging] = useState(false);

    const handleFiles = useCallback((files: FileList) => {
        const imageFiles = Array.from(files).filter(f => f.type.startsWith('image/'));
        const remaining = maxImages - values.length;
        const filesToProcess = imageFiles.slice(0, remaining);

        if (filesToProcess.length === 0) return;

        const promises = filesToProcess.map(file => {
            return new Promise<string>((resolve) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(reader.result as string);
                reader.readAsDataURL(file);
            });
        });

        Promise.all(promises).then(newImages => {
            onChange([...values, ...newImages]);
        });
    }, [values, onChange, maxImages]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
    }, [handleFiles]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback(() => {
        setIsDragging(false);
    }, []);

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            handleFiles(e.target.files);
        }
    }, [handleFiles]);

    const handleRemove = useCallback((index: number) => {
        onChange(values.filter((_, i) => i !== index));
    }, [values, onChange]);

    const canAddMore = values.length < maxImages;

    return (
        <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-600">
                {label} (hasta {maxImages}) {required && <span className="text-pink-500">*</span>}
            </label>

            {/* Preview grid */}
            {values.length > 0 && (
                <div className="flex flex-wrap gap-3 mb-2">
                    {values.map((value, index) => (
                        <div key={index} className="relative group w-24 h-24 rounded-xl overflow-hidden border-2 border-purple-200">
                            <img
                                src={value}
                                alt={`Producto ${index + 1}`}
                                className="w-full h-full object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => handleRemove(index)}
                                className="absolute top-1 right-1 w-5 h-5 rounded-full bg-pink-500 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-pink-600 flex items-center justify-center text-xs font-bold"
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Upload area */}
            {canAddMore && (
                <label
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed cursor-pointer transition-all ${isDragging
                            ? 'border-purple-500 bg-purple-100'
                            : 'border-purple-200 bg-purple-50 hover:border-purple-400 hover:bg-purple-100'
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        <span className="text-sm text-gray-600">
                            Añadir imágenes ({values.length}/{maxImages})
                        </span>
                    </div>
                    <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleInputChange}
                        className="hidden"
                    />
                </label>
            )}
        </div>
    );
}
