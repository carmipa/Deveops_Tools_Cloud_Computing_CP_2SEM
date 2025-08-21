'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Stage, Layer, Image as KonvaImage, Transformer } from 'react-konva';
import Konva from 'konva';

// Hook customizado para carregar imagens de uma URL
const useImage = (url: string | null | undefined): [HTMLImageElement | undefined, string] => {
    const [image, setImage] = useState<HTMLImageElement>();
    const [status, setStatus] = useState<'loading' | 'loaded' | 'failed'>('loading');

    // ITENS #2 e #3 APLICADOS AQUI
    useEffect(() => {
        if (!url) {
            setImage(undefined);
            return;
        }
        setStatus('loading');
        const img = new window.Image();
        // Item #2: crossOrigin é definido ANTES do src para evitar falhas em alguns navegadores
        img.crossOrigin = 'Anonymous';
        img.src = url;

        img.onload = () => {
            setImage(img);
            setStatus('loaded');
        };
        img.onerror = () => {
            setStatus('failed');
        };

        // Item #3: Função de limpeza para evitar vazamentos de memória
        return () => {
            img.onload = null;
            img.onerror = null;
        };
    }, [url]);

    return [image, status];
};

// ITEM #1 APLICADO AQUI: Componente do produto com ferramenta de transformação
const DraggableProduct = ({ imageUrl }: { imageUrl: string }) => {
    const [image, imageStatus] = useImage(imageUrl);
    const [isSelected, setIsSelected] = useState(false);
    const imageRef = useRef<Konva.Image>(null);
    const transformerRef = useRef<Konva.Transformer>(null);

    useEffect(() => {
        if (isSelected && imageRef.current && transformerRef.current) {
            // Anexa o transformer à imagem quando ela é selecionada
            transformerRef.current.nodes([imageRef.current]);
            transformerRef.current.getLayer()?.batchDraw();
        }
    }, [isSelected]);

    if (imageStatus !== 'loaded' || !image) {
        return null;
    }

    return (
        <>
            <KonvaImage
                ref={imageRef}
                image={image}
                x={100}
                y={150}
                scaleX={0.5} // Tamanho inicial um pouco maior
                scaleY={0.5}
                draggable
                onClick={() => setIsSelected(!isSelected)}
                onTap={() => setIsSelected(!isSelected)}
            />
            {/* O Transformer só é renderizado quando a imagem está selecionada */}
            {isSelected && (
                <Transformer
                    ref={transformerRef}
                    rotateEnabled={true}
                    enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
                    boundBoxFunc={(oldBox, newBox) => {
                        // Limita o tamanho mínimo durante o redimensionamento
                        if (newBox.width < 50 || newBox.height < 50) {
                            return oldBox;
                        }
                        return newBox;
                    }}
                />
            )}
        </>
    );
};


export default function VirtualTryOnCanvas({ backgroundImageUrl, objectImageUrl }: VirtualTryOnCanvasProps) {
    const [backgroundImage] = useImage(backgroundImageUrl);

    // ITEM #4 APLICADO AQUI: Lógica para ajustar a foto do cliente proporcionalmente
    const getBackgroundProps = (canvasWidth: number, canvasHeight: number, image?: HTMLImageElement) => {
        if (!image) return { scale: 1, x: 0, y: 0 };

        // Calcula a escala para que a imagem caiba no canvas sem distorcer (efeito "contain")
        const scale = Math.min(canvasWidth / image.width, canvasHeight / image.height);

        // Centraliza a imagem no canvas
        const x = (canvasWidth - image.width * scale) / 2;
        const y = (canvasHeight - image.height * scale) / 2;

        return { scale, x, y };
    };

    const backgroundProps = getBackgroundProps(500, 700, backgroundImage);

    return (
        <div className="w-full flex justify-center p-4 bg-white rounded-lg shadow-md border">
            <Stage width={500} height={700} style={{ backgroundColor: '#e9ecef' }}>
                <Layer>
                    {/* Imagem de fundo (o cliente) com escala e posição corrigidas */}
                    {backgroundImage && (
                        <KonvaImage
                            image={backgroundImage}
                            width={backgroundImage.width}
                            height={backgroundImage.height}
                            scaleX={backgroundProps.scale}
                            scaleY={backgroundProps.scale}
                            x={backgroundProps.x}
                            y={backgroundProps.y}
                        />
                    )}

                    {/* Imagem do produto, agora com as ferramentas de transformação */}
                    {objectImageUrl && <DraggableProduct imageUrl={objectImageUrl} />}
                </Layer>
            </Stage>
        </div>
    );
}