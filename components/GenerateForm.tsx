'use client';

import { useState } from 'react';
import { ImageUploader } from './ImageUploader';
import { MultiImageUploader } from './MultiImageUploader';

interface FormData {
    personaje: string | null;
    escenario: string | null;
    productos: string[];
    descripcion: string;
    dimImagen1: string;
    dimImagen2: string;
    dimImagen3: string;
}

interface FileResult {
    url: string;
    name: string;
}

interface GenerateResponse {
    success: boolean;
    folder?: string;
    files?: {
        imagen1?: FileResult;
        imagen2?: FileResult;
        imagen3?: FileResult;
    };
    error?: string;
}

type Status = 'idle' | 'loading' | 'success' | 'error';

export function GenerateForm() {
    const [formData, setFormData] = useState<FormData>({
        personaje: null,
        escenario: null,
        productos: [],
        descripcion: '',
        dimImagen1: '1080x1080',
        dimImagen2: '1080x1350',
        dimImagen3: '1080x1920',
    });

    const [status, setStatus] = useState<Status>('idle');
    const [result, setResult] = useState<GenerateResponse | null>(null);
    const [errorMessage, setErrorMessage] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validate
        if (!formData.personaje || !formData.escenario || formData.productos.length === 0) {
            alert('Por favor, sube todas las imágenes requeridas');
            return;
        }

        if (!formData.descripcion.trim()) {
            alert('Por favor, escribe una descripción del contenido');
            return;
        }

        setStatus('loading');
        setResult(null);
        setErrorMessage('');

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    personaje: formData.personaje,
                    escenario: formData.escenario,
                    productos: formData.productos,
                    descripcion: formData.descripcion,
                    dimImagen1: formData.dimImagen1,
                    dimImagen2: formData.dimImagen2,
                    dimImagen3: formData.dimImagen3,
                }),
            });

            const data: GenerateResponse = await response.json();

            if (data.success) {
                setStatus('success');
                setResult(data);
            } else {
                throw new Error(data.error || 'Error desconocido');
            }
        } catch (error) {
            console.error('Error:', error);
            setStatus('error');
            setErrorMessage(error instanceof Error ? error.message : 'Ha ocurrido un error');
        }
    };

    const resetForm = () => {
        setFormData({
            personaje: null,
            escenario: null,
            productos: [],
            descripcion: '',
            dimImagen1: '1080x1080',
            dimImagen2: '1080x1350',
            dimImagen3: '1080x1920',
        });
        setStatus('idle');
        setResult(null);
        setErrorMessage('');
    };

    // Loading state
    if (status === 'loading') {
        return (
            <div className="form-card text-center py-12">
                <div className="spinner mx-auto mb-5"></div>
                <p className="text-purple-600 text-lg font-medium">Generando tu contenido con IA...</p>
                <p className="text-gray-400 mt-2">Esto puede tardar unos momentos</p>
            </div>
        );
    }

    // Success state
    if (status === 'success' && result) {
        const fileLabels: Record<string, string> = {
            imagen1: '🖼️ Imagen 1',
            imagen2: '🖼️ Imagen 2',
            imagen3: '🖼️ Imagen 3',
        };

        return (
            <div className="results-card">
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-green-400 rounded-full flex items-center justify-center text-2xl">
                        ✓
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-green-700">¡Contenido Generado!</h2>
                        <p className="text-green-600">Tu contenido está listo para descargar</p>
                    </div>
                </div>

                {result.folder && (
                    <div className="bg-purple-50 p-4 rounded-xl mb-5 text-purple-600">
                        📁 Carpeta: <strong className="text-purple-700">{result.folder}</strong>
                    </div>
                )}

                <ul className="space-y-3">
                    {result.files && Object.entries(result.files).map(([key, file]) => (
                        <li key={key} className="download-item">
                            <div className="flex items-center gap-3">
                                <span className="file-icon">🖼️</span>
                                <div>
                                    <strong>{fileLabels[key] || key}</strong>
                                    <p className="text-gray-400 text-sm">{file.name || 'imagen.jpg'}</p>
                                </div>
                            </div>
                            <a
                                href={file.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="download-btn"
                            >
                                Descargar
                            </a>
                        </li>
                    ))}
                </ul>

                <button onClick={resetForm} className="btn-submit mt-6">
                    <span>🔄</span> Generar otro contenido
                </button>
            </div>
        );
    }

    // Error state
    if (status === 'error') {
        return (
            <div className="error-card text-center py-8">
                <div className="text-5xl mb-4">😕</div>
                <p className="text-red-600 text-lg">{errorMessage || 'Ha ocurrido un error'}</p>
                <button onClick={resetForm} className="btn-retry mt-5">
                    Intentar de nuevo
                </button>
            </div>
        );
    }

    // Form state
    return (
        <form onSubmit={handleSubmit}>
            {/* Sección de Imágenes */}
            <div className="form-card mb-6">
                <h2 className="section-title">
                    <span className="icon">📸</span>
                    Imágenes de Referencia
                </h2>

                <div className="space-y-5">
                    <ImageUploader
                        label="Imagen del Personaje (dueña/modelo)"
                        value={formData.personaje}
                        onChange={(v) => setFormData(prev => ({ ...prev, personaje: v }))}
                        required
                    />

                    <ImageUploader
                        label="Imagen del Escenario"
                        value={formData.escenario}
                        onChange={(v) => setFormData(prev => ({ ...prev, escenario: v }))}
                        required
                    />

                    <MultiImageUploader
                        label="Imágenes de Productos/Trabajos"
                        values={formData.productos}
                        onChange={(v) => setFormData(prev => ({ ...prev, productos: v }))}
                        maxImages={4}
                        required
                    />
                </div>
            </div>

            {/* Sección de Descripción */}
            <div className="form-card mb-6">
                <h2 className="section-title">
                    <span className="icon">📝</span>
                    Descripción del Contenido
                </h2>

                <div>
                    <label className="text-sm font-medium text-gray-600 mb-2 block">
                        Texto descriptivo / Instrucciones <span className="text-pink-500">*</span>
                    </label>
                    <textarea
                        value={formData.descripcion}
                        onChange={(e) => setFormData(prev => ({ ...prev, descripcion: e.target.value }))}
                        placeholder="Describe qué tipo de contenido quieres generar. Ejemplo: 'Promoción de extensiones de pestañas para San Valentín, estilo elegante y romántico, colores rosados...'"
                        className="form-textarea"
                        required
                    />
                </div>
            </div>

            {/* Sección de Dimensiones */}
            <div className="form-card mb-6">
                <h2 className="section-title">
                    <span className="icon">📐</span>
                    Dimensiones del Contenido
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="text-sm font-medium text-gray-600 mb-2 block">Dimensiones Imagen 1</label>
                        <select
                            value={formData.dimImagen1}
                            onChange={(e) => setFormData(prev => ({ ...prev, dimImagen1: e.target.value }))}
                            className="form-select"
                        >
                            <option value="1080x1080">Feed Cuadrado (1080x1080)</option>
                            <option value="1080x1350">Feed Vertical (1080x1350)</option>
                            <option value="1080x1920">Stories (1080x1920)</option>
                        </select>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-gray-600 mb-2 block">Dimensiones Imagen 2</label>
                        <select
                            value={formData.dimImagen2}
                            onChange={(e) => setFormData(prev => ({ ...prev, dimImagen2: e.target.value }))}
                            className="form-select"
                        >
                            <option value="1080x1080">Feed Cuadrado (1080x1080)</option>
                            <option value="1080x1350">Feed Vertical (1080x1350)</option>
                            <option value="1080x1920">Stories (1080x1920)</option>
                        </select>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-gray-600 mb-2 block">Dimensiones Imagen 3</label>
                        <select
                            value={formData.dimImagen3}
                            onChange={(e) => setFormData(prev => ({ ...prev, dimImagen3: e.target.value }))}
                            className="form-select"
                        >
                            <option value="1080x1080">Feed Cuadrado (1080x1080)</option>
                            <option value="1080x1350">Feed Vertical (1080x1350)</option>
                            <option value="1080x1920">Stories (1080x1920)</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Botón de Envío */}
            <button type="submit" className="btn-submit">
                <span>🚀</span> Generar Contenido
            </button>
        </form>
    );
}
