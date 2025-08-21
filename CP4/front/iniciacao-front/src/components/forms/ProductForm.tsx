'use client';

import React, { useState, useEffect } from 'react';
import { createProduto, updateProduto } from '@/lib/api';

// Usaremos a interface Produto, mas sem a urlImagem, pois ela não é parte do form
interface Product {
    id: number;
    nome: string;
    tipo: string;
}

interface ProductFormProps {
    productToEdit?: Product | null;
    onSuccess: () => void;
}

export default function ProductForm({ productToEdit, onSuccess }: ProductFormProps) {
    const [nome, setNome] = useState('');
    const [tipo, setTipo] = useState('');
    const [imagemFile, setImagemFile] = useState<File | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (productToEdit) {
            setNome(productToEdit.nome);
            setTipo(productToEdit.tipo);
        } else {
            setNome('');
            setTipo('');
            setImagemFile(null);
        }
    }, [productToEdit]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setImagemFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!nome || !tipo) {
            setError('Nome e Tipo são obrigatórios.');
            return;
        }
        if (!productToEdit && !imagemFile) {
            setError('A imagem é obrigatória para criar um novo produto.');
            return;
        }

        setIsSubmitting(true);
        setError(null);

        try {
            if (productToEdit) {
                await updateProduto(productToEdit.id, nome, tipo, imagemFile || undefined);
            } else {
                await createProduto(nome, tipo, imagemFile!);
            }
            onSuccess();
        } catch (err) {
            console.error(err);
            setError('Ocorreu um erro ao salvar o produto. Tente novamente.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Campo Nome */}
            <div>
                <label htmlFor="nome" className="block text-sm font-medium text-gray-700 mb-1">Nome do Produto</label>
                <input type="text" id="nome" value={nome} onChange={(e) => setNome(e.target.value)}
                       className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary"
                />
            </div>
            {/* Campo Tipo */}
            <div>
                <label htmlFor="tipo" className="block text-sm font-medium text-gray-700 mb-1">Tipo do Produto</label>
                <input type="text" id="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}
                       className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary"
                />
            </div>
            {/* Campo Imagem */}
            <div>
                <label htmlFor="imagem" className="block text-sm font-medium text-gray-700 mb-1">Imagem do Produto</label>
                <input type="file" id="imagem" accept="image/*" onChange={handleFileChange}
                       className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-brand-primary file:text-white hover:file:bg-blue-700"
                />
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <div className="flex justify-end gap-3 mt-4">
                <button type="submit" disabled={isSubmitting} className="bg-brand-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400">
                    {isSubmitting ? 'Salvando...' : 'Salvar'}
                </button>
            </div>
        </form>
    );
}