'use client';

import { useState } from 'react';
import Image from 'next/image';
import FaceCapture from '@/components/features/FaceCapture';
import Modal from '@/components/ui/Modal'; // Importa o nosso componente de Modal
import { Trash2 } from 'lucide-react'; // Ícone para o botão de excluir

export default function RostoTestePage() {
    const [isCameraOn, setIsCameraOn] = useState(false);
    const [capturedFaces, setCapturedFaces] = useState<string[]>([]);

    // NOVO: Estado para controlar qual imagem está sendo vista no modal
    const [viewingImage, setViewingImage] = useState<string | null>(null);

    const handleCapture = (imageSrc: string) => {
        setCapturedFaces(prevFaces => [...prevFaces, imageSrc]);
        setIsCameraOn(false);
    };

    const startCapture = () => {
        setIsCameraOn(true);
    };

    // NOVO: Função para remover uma imagem da galeria
    const handleDeleteFace = (indexToDelete: number) => {
        if (window.confirm(`Tem certeza que deseja excluir a Captura #${indexToDelete + 1}?`)) {
            setCapturedFaces(faces => faces.filter((_, index) => index !== indexToDelete));
        }
    };

    return (
        <>
            <div className="container mx-auto p-8">
                <h1 className="text-3xl font-bold text-center mb-6">Teste de Captura de Rosto com IA</h1>

                {isCameraOn ? (
                    <FaceCapture onCapture={handleCapture} onClose={() => setIsCameraOn(false)} />
                ) : (
                    <div className="text-center mb-8">
                        <button onClick={startCapture} className="bg-brand-primary text-white px-6 py-3 rounded-lg text-xl hover:bg-blue-700 transition-colors">
                            Iniciar Câmera para Captura
                        </button>
                    </div>
                )}

                {capturedFaces.length > 0 && (
                    <section className="mt-12">
                        <h2 className="text-2xl font-bold text-center mb-6">Capturas da Sessão</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {capturedFaces.map((face, index) => (
                                <div key={index} className="group relative bg-white p-2 rounded-lg shadow-md border">
                                    <Image
                                        src={face}
                                        alt={`Rosto capturado ${index + 1}`}
                                        width={200}
                                        height={200}
                                        className="w-full h-auto object-contain rounded-md cursor-pointer"
                                        // NOVO: Ao clicar, abre o modal
                                        onClick={() => setViewingImage(face)}
                                    />
                                    <p className="text-center text-xs text-gray-500 mt-1">Captura #{index + 1}</p>

                                    {/* NOVO: Botão de exclusão que aparece no hover */}
                                    <button
                                        onClick={() => handleDeleteFace(index)}
                                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                        title="Excluir captura"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* NOVO: Modal para exibir a imagem ampliada */}
            <Modal isOpen={!!viewingImage} onClose={() => setViewingImage(null)} title="Visualização da Captura">
                {viewingImage && (
                    <Image
                        src={viewingImage}
                        alt="Imagem ampliada"
                        width={500}
                        height={500}
                        className="w-full h-auto object-contain rounded-md"
                    />
                )}
            </Modal>
        </>
    );
}