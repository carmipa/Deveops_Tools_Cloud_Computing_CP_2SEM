'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic'; // NOVO: Importa a função dynamic
import { getClientes, getProdutos, Cliente, Produto } from '@/lib/api';
import { Shirt, User, Loader2, AlertTriangle } from 'lucide-react';

// --- ALTERAÇÃO PRINCIPAL AQUI ---
// Carregamos o componente do canvas de forma dinâmica, desabilitando a renderização no servidor (ssr: false).
const VirtualTryOnCanvas = dynamic(() => import('@/components/features/VirtualTryOnCanvas'), {
    ssr: false,
    loading: () => (
        <div className="w-[500px] h-[700px] flex items-center justify-center bg-gray-200 rounded-lg">
            <Loader2 className="animate-spin h-8 w-8 text-gray-500" />
            <p className="ml-2">Carregando Provador...</p>
        </div>
    )
});

export default function ProvadorPage() {
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [produtos, setProdutos] = useState<Produto[]>([]);
    const [selectedClientImg, setSelectedClientImg] = useState<string | null>(null);
    const [selectedProductImg, setSelectedProductImg] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const [clientRes, productRes] = await Promise.all([
                    getClientes(0, 100),
                    getProdutos(0, 100)
                ]);
                setClientes(clientRes.data.content || []);
                setProdutos(productRes.data.content || []);
            } catch (err) {
                console.error("Falha ao buscar dados:", err);
                setError("Não foi possível carregar os dados. Verifique se o backend está em execução.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleClientChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedClientImg(e.target.value || null);
    };

    const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedProductImg(null);
        setTimeout(() => setSelectedProductImg(e.target.value || null), 0);
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
                <Loader2 className="animate-spin h-8 w-8 mb-2" />
                <p>Carregando dados de clientes e produtos...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-red-600 bg-red-50 rounded-lg p-4">
                <AlertTriangle className="h-8 w-8 mb-2" />
                <p className="font-semibold">Ocorreu um erro</p>
                <p>{error}</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 md:p-8 space-y-8">
            <h1 className="text-3xl font-bold text-center">Provador Virtual</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 bg-white rounded-xl shadow-lg border">
                <div className="flex items-start gap-4">
                    <div className="flex-grow">
                        <label htmlFor="client-select" className="flex items-center gap-2 text-lg font-semibold text-gray-700 mb-2">
                            <User /> 1. Escolha o Cliente
                        </label>
                        <select id="client-select" onChange={handleClientChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-brand-primary focus:border-brand-primary">
                            <option value="">Selecione um cliente...</option>
                            {clientes.map(cliente => (
                                <option key={cliente.id} value={cliente.urlImagem}>{cliente.nome}</option>
                            ))}
                        </select>
                    </div>
                    {selectedClientImg && (
                        <div className="mt-9">
                            <Image src={selectedClientImg} alt="Preview Cliente" width={64} height={64} className="rounded-md object-cover border-2 border-brand-primary" />
                        </div>
                    )}
                </div>

                <div className="flex items-start gap-4">
                    <div className="flex-grow">
                        <label htmlFor="product-select" className="flex items-center gap-2 text-lg font-semibold text-gray-700 mb-2">
                            <Shirt /> 2. Escolha o Produto
                        </label>
                        <select id="product-select" onChange={handleProductChange} className="w-full p-2 border border-gray-300 rounded-md focus:ring-brand-primary focus:border-brand-primary" disabled={!selectedClientImg}>
                            <option value="">Selecione um produto...</option>
                            {produtos.map(produto => (
                                <option key={produto.id} value={produto.urlImagem}>{produto.nome} - {produto.tipo}</option>
                            ))}
                        </select>
                        {!selectedClientImg && <p className="text-xs text-gray-500 mt-1">Selecione um cliente primeiro.</p>}
                    </div>
                    {selectedProductImg && (
                        <div className="mt-9">
                            <Image src={selectedProductImg} alt="Preview Produto" width={64} height={64} className="rounded-md object-cover border-2 border-brand-primary" />
                        </div>
                    )}
                </div>
            </div>

            <div className="flex justify-center">
                <VirtualTryOnCanvas
                    backgroundImageUrl={selectedClientImg}
                    objectImageUrl={selectedProductImg}
                />
            </div>
            <p className="text-center text-gray-600">Use o mouse para mover, girar e redimensionar a imagem do produto sobre o corpo do cliente.</p>
        </div>
    );
}