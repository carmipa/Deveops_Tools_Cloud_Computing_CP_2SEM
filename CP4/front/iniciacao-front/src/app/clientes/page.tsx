'use client';

import { useState, useEffect } from 'react';
import { getClientes, deleteCliente, Cliente } from '@/lib/api';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import Modal from '@/components/ui/Modal'; // <-- CAMINHO CORRIGIDO
import ClientForm from '@/components/forms/ClientForm'; // <-- CAMINHO CORRIGIDO

export default function ClientesPage() {
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<Cliente | null>(null);

    const fetchClientes = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await getClientes();
            const fetchedClientes = response.data.content || [];
            fetchedClientes.sort((a, b) => b.id - a.id);
            setClientes(fetchedClientes);
        } catch (error) {
            console.error("Erro ao buscar clientes:", error);
            setClientes([]);
            setError('Falha ao carregar clientes. O backend está em execução?');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClientes();
    }, []);

    const handleDelete = async (id: number) => {
        if (window.confirm('Tem certeza que deseja excluir este cliente?')) {
            await deleteCliente(id);
            await fetchClientes();
        }
    };

    const handleOpenModalForCreate = () => {
        setEditingClient(null);
        setIsModalOpen(true);
    };

    const handleOpenModalForEdit = (client: Cliente) => {
        setEditingClient(client);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingClient(null);
    };

    const handleSuccess = () => {
        handleCloseModal();
        fetchClientes();
    };

    return (
        <>
            <div className="container mx-auto p-4 md:p-8">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold">Gerenciar Clientes</h1>
                    <button
                        onClick={handleOpenModalForCreate}
                        className="bg-brand-primary text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors">
                        <PlusCircle size={20} />
                        Adicionar Cliente
                    </button>
                </div>

                {/* Restante do código... (sem alterações) */}
                {loading && <p className="text-center">Carregando...</p>}
                {error && !loading && <div className="text-center bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert"><strong className="font-bold">Ocorreu um erro!</strong><span className="block sm:inline"> {error}</span></div>}
                {!loading && !error && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {clientes.length > 0 ? (clientes.map((cliente) => (
                            <div key={cliente.id} className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
                                <img src={cliente.urlImagem} alt={cliente.nome} className="w-full h-48 object-cover bg-gray-200" />
                                <div className="p-4 flex flex-col flex-grow">
                                    <h2 className="text-xl font-semibold mb-2 flex-grow">{cliente.nome}</h2>
                                    <div className="flex justify-end gap-3 mt-4">
                                        <button onClick={() => handleOpenModalForEdit(cliente)} className="text-gray-600 hover:text-blue-600"><Edit size={20}/></button>
                                        <button onClick={() => handleDelete(cliente.id)} className="text-gray-600 hover:text-red-600"><Trash2 size={20}/></button>
                                    </div>
                                </div>
                            </div>
                        ))) : (<p className="col-span-full text-center text-gray-500">Nenhum cliente encontrado.</p>)}
                    </div>
                )}
            </div>
            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingClient ? 'Editar Cliente' : 'Adicionar Novo Cliente'}>
                <ClientForm clientToEdit={editingClient} onSuccess={handleSuccess} />
            </Modal>
        </>
    );
}