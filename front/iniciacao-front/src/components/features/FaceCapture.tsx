// src/components/features/FaceCapture.tsx
'use client';

import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import { Loader2 } from 'lucide-react';

interface FaceCaptureProps {
    onCapture: (imageSrc: string) => void;
    onClose: () => void;
}

type Detection = {
    boundingBox: {
        xCenter: number;
        yCenter: number;
        width: number;
        height: number;
    };
};

type Results = {
    detections: Detection[];
};

export default function FaceCapture({ onCapture, onClose }: FaceCaptureProps) {
    const webcamRef = useRef<Webcam>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const cameraUtilRef = useRef<{ stop: () => void } | null>(null);
    const lastDetectionRef = useRef<Results | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const isLoadingRef = useRef(true);

    // Desenha o vídeo e a caixa do rosto no canvas
    const onResults = (results: Results) => {
        lastDetectionRef.current = results;
        if (webcamRef.current?.video && canvasRef.current) {
            const video = webcamRef.current.video;
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                ctx.save();
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                if (results.detections.length > 0) {
                    const box = results.detections[0].boundingBox;
                    ctx.strokeStyle = '#00FF00';
                    ctx.lineWidth = 4;
                    ctx.strokeRect(
                        (box.xCenter - box.width / 2) * canvas.width,
                        (box.yCenter - box.height / 2) * canvas.height,
                        box.width * canvas.width,
                        box.height * canvas.height
                    );
                }
                ctx.restore();
            }
        }
    };

    // Inicializa o MediaPipe FaceDetection e a câmera
    useEffect(() => {
        let isMounted = true;
        const initialize = async () => {
            try {
                const faceDetectionModule = await import('@mediapipe/face_detection');
                const cameraModule = await import('@mediapipe/camera_utils');

                const faceDetection = new faceDetectionModule.FaceDetection({
                    locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`,
                });
                faceDetection.setOptions({ minDetectionConfidence: 0.5, model: 'short' });
                faceDetection.onResults(onResults);

                if (webcamRef.current?.video) {
                    const camera = new cameraModule.Camera(webcamRef.current.video, {
                        onFrame: async () => {
                            if (webcamRef.current?.video && webcamRef.current.video.readyState >= 4) {
                                await faceDetection.send({ image: webcamRef.current.video });
                                if (isLoadingRef.current && isMounted) {
                                    setIsLoading(false);
                                    isLoadingRef.current = false;
                                }
                            }
                        },
                    });
                    camera.start();
                    cameraUtilRef.current = camera;
                } else {
                    setError('Câmera não encontrada.');
                }
            } catch {
                setError('Não foi possível carregar a câmera com IA.');
            }
        };
        initialize();
        return () => {
            isMounted = false;
            cameraUtilRef.current?.stop();
        };
    }, []);

    // Captura a imagem do rosto detectado com padding
    const handleCaptureClick = () => {
        const video = webcamRef.current?.video;
        const detections = lastDetectionRef.current?.detections;
        if (!video || !detections || detections.length === 0) {
            alert('Nenhum rosto detectado.');
            return;
        }
        try {
            const detection = detections[0];
            const box = detection.boundingBox;
            const videoWidth = video.videoWidth;
            const videoHeight = video.videoHeight;

            // Coordenadas do rosto
            const x = (box.xCenter - box.width / 2) * videoWidth;
            const y = (box.yCenter - box.height / 2) * videoHeight;
            const width = box.width * videoWidth;
            const height = box.height * videoHeight;

            // Adiciona padding
            const paddingX = width * 0.25;
            const paddingY = height * 0.4;
            const sx = Math.max(0, x - paddingX);
            const sy = Math.max(0, y - paddingY);
            const sw = Math.min(videoWidth - sx, width + 2 * paddingX);
            const sh = Math.min(videoHeight - sy, height + 2 * paddingY);

            // Cria canvas temporário
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = sw;
            tempCanvas.height = sh;
            const tempCtx = tempCanvas.getContext('2d');
            if (tempCtx) {
                tempCtx.drawImage(video, sx, sy, sw, sh, 0, 0, sw, sh);
                const imageSrc = tempCanvas.toDataURL('image/png');
                onCapture(imageSrc);
            } else {
                alert('Erro ao acessar o canvas.');
            }
        } catch {
            alert('Ocorreu um erro ao capturar a imagem.');
        }
    };

    if (error) {
        return <div className="text-center text-red-500 p-4">{error}</div>;
    }

    return (
        <div className="flex flex-col items-center gap-4 w-full">
            <div className="relative w-full max-w-2xl mx-auto border-2 border-dashed p-1 rounded-md bg-gray-900">
                {isLoading && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-70 rounded-md text-white z-20">
                        <Loader2 className="animate-spin h-8 w-8" />
                        <span className="mt-2 text-lg">Carregando modelo de IA...</span>
                    </div>
                )}
                <Webcam
                    ref={webcamRef}
                    audio={false}
                    style={{ display: 'none' }}
                    videoConstraints={{ width: 1280, height: 720 }}
                />
                <canvas ref={canvasRef} className="w-full h-auto rounded-md" />
            </div>
            <div className="flex items-center gap-4 mt-2">
                <button
                    onClick={onClose}
                    type="button"
                    className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
                >
                    Cancelar
                </button>
                <button
                    onClick={handleCaptureClick}
                    disabled={isLoading}
                    type="button"
                    className="bg-red-600 text-white px-6 py-2 rounded-lg font-semibold disabled:bg-red-400 disabled:cursor-not-allowed"
                >
                    Capturar Rosto
                </button>
            </div>
        </div>
    );
}