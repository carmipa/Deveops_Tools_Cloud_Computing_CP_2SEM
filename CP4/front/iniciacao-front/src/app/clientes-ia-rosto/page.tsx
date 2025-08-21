'use client';

import ClientFormIARosto from '@/components/forms/ClienteForm-ia-rosto';

export default function CadastroClienteIARostoPage() {
    const handleSuccess = () => {
        alert('Cliente salvo com sucesso! (Redirecionamento pode ser adicionado aqui)');
    };

    return (
        <div className="container mx-auto p-4 md:p-8">
            <h1 className="text-3xl font-bold mb-8">Cadastro de Cliente com Captura de Rosto</h1>
            <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-md">
                <ClientFormIARosto onSuccess={handleSuccess} />
            </div>
        </div>
    );
}