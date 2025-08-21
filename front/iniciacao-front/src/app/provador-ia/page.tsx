// src/app/provador-ia/page.tsx
'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import AvatarCustomizer from '@/components/forms/AvatarCustomizer';
import { AvatarConfig } from '@/components/features/AvatarCanvas';
import { Loader2, Camera, User, Shirt } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import FaceCapture from '@/components/features/FaceCapture';
import Image from 'next/image';

// Carrega o canvas de forma dinâmica
const AvatarCanvas = dynamic(() => import('@/components/features/AvatarCanvas'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full flex items-center justify-center bg-gray-200 rounded-lg">
            <Loader2 className="animate-spin h-8 w-8 text-gray-500" />
            <p className="ml-2">Carregando Estúdio 3D...</p>
        </div>
    ),
});

// Lista de roupas para teste
const mockRoupas = [
    {
        id: 1,
        nome: 'Moletom Masculino',
        modelUrl: '/modelo3d/roupas/moletom_masculino.glb',
    },
    // Adicione mais roupas conforme necessário
];

const CACHE_KEY = 'vestja_avatar_cache';

export default function ProvadorIAPage() {
    const [config, setConfig] = useState<AvatarConfig>({
        altura: 1.75,
        larguraOmbros: 0.55,
        tamanhoBarriga: 1.0,
        peso: 70,
    });

    const [cachedAvatars, setCachedAvatars] = useState<AvatarConfig[]>([]);
    const [isCaptureModalOpen, setIsCaptureModalOpen] = useState(false);
    const [capturedFaceImage, setCapturedFaceImage] = useState<string | null>(null);
    const [selectedClothingUrl, setSelectedClothingUrl] = useState<string | null>(null);

    useEffect(() => {
        try {
            const cachedData = localStorage.getItem(CACHE_KEY);
            if (cachedData) {
                setCachedAvatars(JSON.parse(cachedData));
            }
        } catch (error) {
            console.error("Falha ao ler o cache de avatares:", error);
        }
    }, []);

    // Salva a configuração atual no cache
    const handleSaveConfig = () => {
        const newCache = [config, ...cachedAvatars].slice(0, 5);
        setCachedAvatars(newCache);
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(newCache));
        } catch (error) {
            console.error("Erro ao salvar avatar no cache:", error);
        }
    };

    // Atualiza a imagem do rosto capturada
    const handleFaceCaptured = (imageSrc: string) => {
        setCapturedFaceImage(imageSrc);
        setIsCaptureModalOpen(false);
    };

    return (
        <>
            <div className="container mx-auto p-4 md:p-8">
                <h1 className="text-3xl font-bold text-center mb-6">Estúdio de Avatar</h1>
                <p className="text-center text-gray-600 mb-8">
                    Personalize o avatar, aplique seu rosto e experimente as roupas.
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    {/* Coluna dos controles */}
                    <div className="lg:col-span-1 space-y-4">

                        {/* Painel de Roupas */}
                        <div className="bg-white p-6 rounded-lg shadow-md border">
                            <h2 className="text-xl font-bold text-center mb-4 flex items-center justify-center gap-2">
                                <Shirt size={22}/> Experimentar Roupas
                            </h2>
                            <div className="space-y-2">
                                {mockRoupas.map((roupa) => (
                                    <button
                                        key={roupa.id}
                                        onClick={() => setSelectedClothingUrl(roupa.modelUrl)}
                                        className="w-full text-left bg-gray-100 p-2 rounded hover:bg-gray-200 transition-colors"
                                    >
                                        {roupa.nome}
                                    </button>
                                ))}
                            </div>
                            {selectedClothingUrl && (
                                <button
                                    onClick={() => setSelectedClothingUrl(null)}
                                    className="w-full mt-3 text-sm text-red-600 hover:underline"
                                >
                                    Remover Roupa
                                </button>
                            )}
                        </div>

                        {/* Painel de Rosto */}
                        <div className="bg-white p-6 rounded-lg shadow-md border">
                            <h2 className="text-xl font-bold text-center mb-4 flex items-center justify-center gap-2">
                                <User size={22}/> Rosto do Avatar
                            </h2>
                            <div className="w-full h-40 bg-gray-100 rounded flex items-center justify-center">
                                {capturedFaceImage ? (
                                    <Image src={capturedFaceImage} alt="Rosto Capturado" width={150} height={150} className="object-contain rounded-md" />
                                ) : (
                                    <p className="text-sm text-gray-500">Nenhum rosto capturado</p>
                                )}
                            </div>
                            <button
                                onClick={() => setIsCaptureModalOpen(true)}
                                className="w-full mt-4 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                            >
                                <Camera size={18} /> {capturedFaceImage ? "Capturar Outro Rosto" : "Capturar Rosto"}
                            </button>
                        </div>

                        {/* Painel de Customização do Corpo */}
                        <AvatarCustomizer
                            config={config}
                            onConfigChange={setConfig}
                            onSave={handleSaveConfig}
                            onLoad={setConfig}
                            cachedAvatars={cachedAvatars}
                        />
                    </div>

                    {/* Coluna do Canvas 3D */}
                    <div className="lg:col-span-2 h-[80vh] min-h-[600px]">
                        <AvatarCanvas
                            config={config}
                            faceImageUrl={capturedFaceImage}
                            clothingUrl={selectedClothingUrl}
                        />
                    </div>
                </div>
            </div>

            {/* Modal de Captura */}
            <Modal isOpen={isCaptureModalOpen} onClose={() => setIsCaptureModalOpen(false)} title="Capturar Rosto com IA">
                <FaceCapture onCapture={handleFaceCaptured} onClose={() => setIsCaptureModalOpen(false)} />
            </Modal>
        </>
    );
}