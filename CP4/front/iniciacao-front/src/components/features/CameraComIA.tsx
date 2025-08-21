'use client';

import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import { Loader2 } from 'lucide-react';

import '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';
import '@mediapipe/selfie_segmentation';
import '@mediapipe/camera_utils';

declare global {
    interface Window {
        SelfieSegmentation: any;
        Camera: any;
    }
}

interface CameraComIAProps {
    onCapture: (imageSrc: string) => void;
    onClose: () => void;
}

export default function CameraComIA({ onCapture, onClose }: CameraComIAProps) {
    const webcamRef = useRef<Webcam>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const cameraUtilRef = useRef<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    const onResults = (results: any) => {
        if (webcamRef.current?.video && canvasRef.current) {
            const video = webcamRef.current.video;
            const canvas = canvasRef.current;
            const canvasCtx = canvas.getContext('2d');
            if (canvasCtx) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                canvasCtx.save();
                canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
                canvasCtx.drawImage(results.segmentationMask, 0, 0, canvas.width, canvas.height);
                canvasCtx.globalCompositeOperation = 'source-in';
                canvasCtx.drawImage(results.image, 0, 0, canvas.width, canvas.height);
                canvasCtx.restore();
            }
        }
    };

    useEffect(() => {
        let isInitialized = false;
        const initialize = async () => {
            if (isInitialized) return;
            isInitialized = true;
            try {
                const [segmentationModule, cameraModule] = await Promise.all([
                    import('@mediapipe/selfie_segmentation'),
                    import('@mediapipe/camera_utils')
                ]);

                const selfieSegmentation = new segmentationModule.SelfieSegmentation({
                    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${file}`,
                });

                selfieSegmentation.setOptions({ modelSelection: 1 });
                selfieSegmentation.onResults(onResults);

                if (webcamRef.current?.video) {
                    const camera = new cameraModule.Camera(webcamRef.current.video, {
                        onFrame: async () => {
                            if(webcamRef.current?.video) {
                                await selfieSegmentation.send({ image: webcamRef.current.video });
                                if (isLoading) setIsLoading(false);
                            }
                        },
                    });
                    camera.start();
                    cameraUtilRef.current = camera;
                }
            } catch (err) {
                console.error("Falha ao carregar ou inicializar módulos do MediaPipe:", err);
            }
        };

        initialize();

        return () => {
            cameraUtilRef.current?.stop();
        };
    }, []);

    const handleCaptureClick = () => {
        if (canvasRef.current) {
            const imageSrc = canvasRef.current.toDataURL('image/png');
            onCapture(imageSrc);
        }
    };

    // --- ALTERAÇÃO AQUI ---
    // Definimos a resolução desejada para a webcam
    const videoConstraints = {
        width: 1280,
        height: 720,
        facingMode: "user"
    };

    return (
        <div className="flex flex-col items-center gap-4 w-full">
            <div className="relative w-full max-w-2xl mx-auto border-2 border-dashed p-1 rounded-md bg-gray-900">
                {isLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-70 rounded-md text-white z-20">
                        <Loader2 className="animate-spin h-8 w-8" />
                        <span className="mt-2 text-lg">Carregando modelo de IA...</span>
                        <span className="text-xs mt-1">(Pode demorar um pouco na primeira vez)</span>
                    </div>
                )}
                <Webcam
                    ref={webcamRef}
                    audio={false}
                    style={{ position: 'absolute', top: -9999, left: -9999 }}
                    // Passamos as restrições de vídeo para o componente Webcam
                    videoConstraints={videoConstraints}
                />
                <canvas
                    ref={canvasRef}
                    className="w-full h-auto rounded-md bg-gray-200"
                />
            </div>
            <div className="flex items-center gap-4 mt-2">
                <button onClick={onClose} type="button" className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors">
                    Cancelar
                </button>
                <button onClick={handleCaptureClick} disabled={isLoading} type="button" className="bg-red-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-red-700 transition-colors disabled:bg-red-400 font-semibold">
                    Capturar Foto
                </button>
            </div>
        </div>
    );
}