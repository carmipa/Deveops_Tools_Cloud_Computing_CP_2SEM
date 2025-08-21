'use client';

import { useState, useEffect } from 'react';
import { getProdutos, deleteProduto } from '@/lib/api';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import Modal from '@/components/ui/Modal'; // <-- CAMINHO CORRIGIDO
import ProductForm from '@/components/forms/ProductForm'; // <-- CAMINHO CORRIGIDO

interface Product {
    id: number;
    nome: string;
    tipo: string;
    urlImagem: string;
}

export default function ProdutosPage() {
    const [produtos, setProdutos] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);

    const fetchProdutos = async () => {
        try {
            setLoading(true);
            const response = await getProdutos();
            const fetchedProdutos = response.data.content || [];
            fetchedProdutos.sort((a, b) => b.id - a.id);
            setProdutos(fetchedProdutos);
        } catch (error) {
            console.error("Erro ao buscar produtos:", error);
            setProdutos([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProdutos();
    }, []);

    const handleDelete = async (id: number) => {
        if (window.confirm('Tem certeza que deseja excluir este produto?')) {
            await deleteProduto(id);
            await fetchProdutos();
        }
    };

    const handleOpenModalForCreate = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const handleOpenModalForEdit = (product: Product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
    };

    const handleSuccess = () => {
        handleCloseModal();
        fetchProdutos();
    };

    return (
        <>
            <div className="container mx-auto p-4 md:p-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold">Gerenciar Produtos</h1>
                    <button onClick={handleOpenModalForCreate} className="bg-brand-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors">
                        <PlusCircle size={20} />
                        Adicionar Produto
                    </button>
                </div>

                {loading ? (
                    <p className="text-center">Carregando...</p>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {produtos.map((produto) => (
                            <div key={produto.id} className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
                                <img src={produto.urlImagem} alt={produto.nome} className="w-full h-48 object-cover bg-gray-200" />

                                <div className="p-4 flex flex-col flex-grow">
                                    <h2 className="text-xl font-semibold">{produto.nome}</h2>
                                    <p className="text-sm text-gray-500 mb-2 flex-grow">{produto.tipo}</p>
                                    <div className="flex justify-end gap-3 mt-4">
                                        <button onClick={() => handleOpenModalForEdit(produto)} className="text-gray-600 hover:text-blue-600"><Edit size={20}/></button>
                                        <button onClick={() => handleDelete(produto.id)} className="text-gray-600 hover:text-red-600"><Trash2 size={20}/></button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingProduct ? 'Editar Produto' : 'Adicionar Novo Produto'}>
                <ProductForm productToEdit={editingProduct} onSuccess={handleSuccess} />
            </Modal>
        </>
    );
}