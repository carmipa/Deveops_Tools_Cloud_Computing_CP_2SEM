'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { createCliente, updateCliente, Cliente } from '@/lib/api';
import { Camera, RefreshCcw, Send } from 'lucide-react';
import FaceCapture from '../features/FaceCapture'; // IMPORTANTE: Usa o FaceCapture

interface ClientFormIARostoProps {
    clientToEdit?: Cliente | null;
    onSuccess: () => void;
}

export default function ClientFormIARosto({ clientToEdit, onSuccess }: ClientFormIARostoProps) {
    const [nome, setNome] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [isCameraOn, setIsCameraOn] = useState(false);

    useEffect(() => {
        if (clientToEdit) { setNome(clientToEdit.nome); } else { setNome(''); }
        setCapturedImage(null);
        setIsCameraOn(false);
    }, [clientToEdit]);

    const handleCapture = (imageSrc: string) => {
        setCapturedImage(imageSrc);
        setIsCameraOn(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!nome) { setError('O nome é obrigatório.'); return; }
        if (!clientToEdit && !capturedImage) {
            setError('A imagem é obrigatória. Use a câmera para capturar uma.');
            return;
        }
        setIsSubmitting(true);
        setError(null);
        try {
            if (clientToEdit) {
                await updateCliente(clientToEdit.id, nome, capturedImage || undefined);
            } else {
                await createCliente(nome, capturedImage!);
            }
            onSuccess();
        } catch (err) {
            setError('Ocorreu um erro ao salvar o cliente. Tente novamente.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isCameraOn) {
        // Usa o FaceCapture em vez do CameraComIA
        return <FaceCapture onCapture={handleCapture} onClose={() => setIsCameraOn(false)} />;
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
                <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-1">Nome do Cliente</label>
                <input type="text" id="nome" value={nome} onChange={(e) => setNome(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Imagem do Rosto</label>
                <div className="w-full p-4 border-2 border-dashed rounded-lg text-center bg-gray-50 min-h-[250px] flex items-center justify-center">
                    {!capturedImage ? (
                        <button type="button" onClick={() => setIsCameraOn(true)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 mx-auto hover:bg-gray-300 transition-colors">
                            <Camera size={20} /> Ligar Câmera para Capturar Rosto
                        </button>
                    ) : (
                        <div className="flex flex-col items-center gap-4">
                            <p className="text-sm font-semibold text-green-700">Rosto capturado!</p>
                            <Image src={capturedImage} alt="Foto Capturada" width={200} height={200} className="rounded-md object-contain bg-gray-200 p-1" />
                            <button type="button" onClick={() => { setCapturedImage(null); setIsCameraOn(true); }} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-300 transition-colors">
                                <RefreshCcw size={20} /> Tirar Outra Foto
                            </button>
                        </div>
                    )}
                </div>
                {clientToEdit && !capturedImage && <p className="text-xs text-gray-500 mt-1">Para manter a imagem atual, não abra a câmera.</p>}
            </div>
            {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}
            <div className="flex justify-end gap-3 mt-4">
                <button type="submit" disabled={isSubmitting} className="bg-brand-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 flex items-center gap-2">
                    <Send size={18} /> {isSubmitting ? 'Salvando...' : 'Salvar Cliente'}
                </button>
            </div>
        </form>
    );
}