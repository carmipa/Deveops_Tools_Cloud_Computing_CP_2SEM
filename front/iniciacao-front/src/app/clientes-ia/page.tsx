'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { getClientes, deleteCliente, Cliente } from '@/lib/api';
import { PlusCircle, Trash2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import ClientFormIA from '@/components/forms/ClientFormIA';

export default function CadastroClienteIAPage() {
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
    const [viewingImage, setViewingImage] = useState<string | null>(null);

    // Busca os clientes na API
    const fetchClientes = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await getClientes(0, 100); // até 100 clientes
            const list = response.data.content ?? [];
            // mostra os mais recentes primeiro
            setClientes(list.sort((a: Cliente, b: Cliente) => b.id - a.id));
        } catch (err) {
            console.error(err);
            setError('Falha ao carregar clientes. O backend está em execução?');
        } finally {
            setLoading(false);
        }
    };

    // Carrega na montagem
    useEffect(() => {
        fetchClientes();
    }, []);

    // Excluir cliente
    const handleDelete = async (id: number) => {
        if (!window.confirm('Tem certeza que deseja excluir este cliente?')) return;
        try {
            await deleteCliente(id);
            await fetchClientes();
        } catch (err) {
            console.error(err);
            setError('Falha ao excluir cliente.');
        }
    };

    // Quando o formulário criar um cliente com sucesso
    const handleSuccess = () => {
        setIsFormModalOpen(false);
        fetchClientes();
    };

    return (
        <>
            <div className="container mx-auto p-4 md:p-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold">Gerenciar Clientes (IA - Corpo)</h1>
                    <button
                        onClick={() => setIsFormModalOpen(true)}
                        className="bg-brand-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
                    >
                        <PlusCircle size={20} />
                        Adicionar Cliente com IA
                    </button>
                </div>

                {loading && <p className="text-center">Carregando clientes...</p>}
                {error && <p className="text-center text-red-500">{error}</p>}

                {!loading && !error && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {clientes.length > 0 ? (
                            clientes.map((cliente) => (
                                <div
                                    key={cliente.id}
                                    className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col group"
                                >
                                    <Image
                                        src={cliente.urlImagem}
                                        alt={cliente.nome}
                                        width={300}
                                        height={300}
                                        className="w-full h-48 object-cover bg-gray-200 cursor-pointer"
                                        onClick={() => setViewingImage(cliente.urlImagem)}
                                    />
                                    <div className="p-4 flex flex-col flex-grow">
                                        <h2 className="text-xl font-semibold mb-2 flex-grow">
                                            {cliente.nome}
                                        </h2>
                                        <div className="flex justify-end gap-3 mt-4">
                                            <button
                                                onClick={() => handleDelete(cliente.id)}
                                                className="text-gray-600 hover:text-red-600"
                                                title="Excluir cliente"
                                            >
                                                <Trash2 size={20} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="col-span-full text-center text-gray-500">
                                Nenhum cliente cadastrado com esta funcionalidade ainda.
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* Modal para o formulário de adição */}
            <Modal
                isOpen={isFormModalOpen}
                onClose={() => setIsFormModalOpen(false)}
                title="Adicionar Novo Cliente com IA (Corpo)"
            >
                <ClientFormIA onSuccess={handleSuccess} />
            </Modal>

            {/* Modal para ampliar a imagem */}
            <Modal
                isOpen={!!viewingImage}
                onClose={() => setViewingImage(null)}
                title="Visualização da Imagem"
            >
                {viewingImage && (
                    <Image
                        src={viewingImage}
                        alt="Imagem ampliada"
                        width={800}
                        height={800}
                        className="w-full h-auto object-contain rounded-md"
                    />
                )}
            </Modal>
        </>
    );
}
