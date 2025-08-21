// src/components/forms/AvatarCustomizer.tsx
'use client';

import { AvatarConfig } from '../features/AvatarCanvas';
import React from 'react';

interface AvatarCustomizerProps {
    config: AvatarConfig;
    onConfigChange: (newConfig: AvatarConfig) => void;
    onSave: () => void;
    onLoad: (config: AvatarConfig) => void;
    cachedAvatars: AvatarConfig[];
}

export default function AvatarCustomizer({
                                             config, onConfigChange, onSave, onLoad, cachedAvatars
                                         }: AvatarCustomizerProps) {
    const set = (patch: Partial<AvatarConfig>) => onConfigChange({ ...config, ...patch });

    return (
        <div className="bg-white p-6 rounded-lg shadow-md border w-full space-y-4">
            <h2 className="text-xl font-bold text-center mb-4">Personalizar Avatar</h2>

            <div className="space-y-3">
                <div>
                    <label className="block text-sm font-medium text-gray-700">
                        Altura: {config.altura.toFixed(2)} m
                    </label>
                    <input type="range" min={1.5} max={2.0} step={0.01}
                           value={config.altura}
                           onChange={(e) => set({ altura: parseFloat(e.target.value) })}
                           className="w-full accent-rose-600" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">
                        Peso: {config.peso.toFixed(1)} kg
                    </label>
                    <input type="range" min={50} max={120} step={0.5}
                           value={config.peso}
                           onChange={(e) => set({ peso: parseFloat(e.target.value) })}
                           className="w-full accent-rose-600" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">
                        Largura dos Ombros: {config.larguraOmbros.toFixed(2)} m
                    </label>
                    <input type="range" min={0.4} max={0.7} step={0.01}
                           value={config.larguraOmbros}
                           onChange={(e) => set({ larguraOmbros: parseFloat(e.target.value) })}
                           className="w-full accent-rose-600" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">
                        Tamanho da Barriga: {config.tamanhoBarriga.toFixed(2)}x
                    </label>
                    <input type="range" min={0.8} max={1.5} step={0.01}
                           value={config.tamanhoBarriga}
                           onChange={(e) => set({ tamanhoBarriga: parseFloat(e.target.value) })}
                           className="w-full accent-rose-600" />
                </div>
            </div>

            <div className="pt-4 text-center">
                <button onClick={onSave} className="bg-brand-primary text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                    Salvar Configuração no Cache
                </button>
            </div>

            {cachedAvatars.length > 0 && (
                <div className="pt-4 border-t">
                    <h3 className="text-lg font-semibold text-center">Últimas 5 Configurações</h3>
                    <ul className="mt-2 space-y-1 text-center">
                        {cachedAvatars.map((c, i) => (
                            <li key={i}>
                                <button onClick={() => onLoad(c)} className="text-blue-600 hover:underline text-sm">
                                    Carregar Avatar #{i + 1} (A: {c.altura.toFixed(2)}m, P: {c.peso.toFixed(1)}kg)
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
