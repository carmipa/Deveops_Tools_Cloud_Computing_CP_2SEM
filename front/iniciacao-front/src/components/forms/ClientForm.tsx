'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
// NOVO: Importa o componente Webcam
import Webcam from "react-webcam";
import { createCliente, updateCliente, Cliente } from '@/lib/api';
import { Camera, RefreshCcw, Send } from 'lucide-react';

interface ClientFormProps {
    clientToEdit?: Cliente | null;
    onSuccess: () => void;
}

export default function ClientForm({ clientToEdit, onSuccess }: ClientFormProps) {
    const [nome, setNome] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // --- LÓGICA DA CÂMERA REFEITA COM REACT-WEBCAM ---
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [cameraIsOn, setCameraIsOn] = useState(false); // NOVO: Controla a exibição da câmera
    const webcamRef = useRef<Webcam>(null); // NOVO: Ref específica para o componente Webcam

    // REMOVIDOS: Os estados de stream e isCameraReady não são mais necessários.

    useEffect(() => {
        if (clientToEdit) { setNome(clientToEdit.nome); } else { setNome(''); }
        setCapturedImage(null);
        setCameraIsOn(false); // Garante que a câmera comece desligada
    }, [clientToEdit]);

    // ALTERADO: A função de captura agora é muito mais simples
    const handleCapture = useCallback(() => {
        if (webcamRef.current) {
            const imageSrc = webcamRef.current.getScreenshot();
            if (imageSrc) {
                setCapturedImage(imageSrc);
                setCameraIsOn(false); // Desliga a câmera após a captura
                setError(null);
            } else {
                setError("Não foi possível capturar a imagem.");
            }
        }
    }, [webcamRef]);

    const handleRetake = () => {
        setCapturedImage(null);
        setCameraIsOn(true); // Liga a câmera novamente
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

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
                <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-1">Nome do Cliente</label>
                <input type="text" id="nome" value={nome} onChange={(e) => setNome(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Imagem do Cliente</label>
                <div className="w-full p-4 border-2 border-dashed rounded-lg text-center bg-gray-50 min-h-[250px] flex items-center justify-center">

                    {/* --- LÓGICA DE EXIBIÇÃO TOTALMENTE REFEITA --- */}

                    {/* Estado 1: Botão para ligar a câmera */}
                    {!cameraIsOn && !capturedImage && (
                        <button type="button" onClick={() => { setCameraIsOn(true); setError(null); }} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 mx-auto hover:bg-gray-300 transition-colors">
                            <Camera size={20} /> Abrir Câmera
                        </button>
                    )}

                    {/* Estado 2: Câmera ligada, pronta para captura */}
                    {cameraIsOn && (
                        <div className="flex flex-col items-center gap-4 w-full">
                            <Webcam
                                audio={false}
                                ref={webcamRef}
                                screenshotFormat="image/jpeg"
                                className="w-full h-auto rounded-md"
                                videoConstraints={{ facingMode: "user" }}
                            />
                            <button type="button" onClick={handleCapture} className="bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-red-700 transition-colors">
                                <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center"><div className="w-4 h-4 rounded-full bg-red-600"></div></div>
                                Capturar Foto
                            </button>
                        </div>
                    )}

                    {/* Estado 3: Imagem capturada */}
                    {capturedImage && (
                        <div className="flex flex-col items-center gap-4">
                            <p className="text-sm font-semibold text-green-700">Imagem capturada!</p>
                            <img src={capturedImage} alt="Foto Capturada" className="w-full h-auto rounded-md" />
                            <button type="button" onClick={handleRetake} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-300 transition-colors">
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