import axios from 'axios';

const apiClient = axios.create({
    baseURL: 'http://localhost:8080/api',
    headers: { 'Content-Type': 'application/json' }
});

// Esta função agora lida com um objeto File (para uploads)
const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
        const result = reader.result as string;
        // Pega apenas a parte do base64, depois da vírgula
        resolve(result.split(',')[1]);
    };
    reader.onerror = error => reject(error);
});

// NOVO: Helper para extrair base64 de uma string data URL (da câmera)
const getBase64FromDataUrl = (dataUrl: string): string | null => {
    const match = dataUrl.match(/,(.*)$/);
    return match ? match[1] : null;
};

// --- Tipos de DTOs ---
export interface Cliente {
    id: number;
    nome: string;
    urlImagem: string;
}

export interface Produto {
    id: number;
    nome: string;
    tipo: string;
    urlImagem: string;
}

// --- API de Clientes ---
export const getClientes = async (page = 0, size = 10) => apiClient.get(`/clientes?page=${page}&size=${size}`);
export const getClienteById = async (id: number) => apiClient.get<Cliente>(`/clientes/${id}`);
export const deleteCliente = async (id: number) => apiClient.delete(`/clientes/${id}`);

// ALTERADO: A função create agora recebe a string data URL da câmera
export const createCliente = async (nome: string, imagemDataUrl: string) => {
    const imagem = getBase64FromDataUrl(imagemDataUrl);
    if (!imagem) throw new Error("Data URL da imagem é inválido");
    return apiClient.post('/clientes', { nome, imagem });
};

// ALTERADO: A função update agora recebe a string data URL da câmera
export const updateCliente = async (id: number, nome: string, imagemDataUrl?: string) => {
    let imagem;
    if (imagemDataUrl) {
        imagem = getBase64FromDataUrl(imagemDataUrl);
        if (!imagem) throw new Error("Data URL da imagem é inválido");
    }
    return apiClient.put(`/clientes/${id}`, { nome, imagem });
};

// --- API de Produtos (sem alterações, continua usando upload de arquivo) ---
export const getProdutos = async (page = 0, size = 10) => apiClient.get(`/produtos?page=${page}&size=${size}`);
export const deleteProduto = async (id: number) => apiClient.delete(`/produtos/${id}`);
export const createProduto = async (nome: string, tipo: string, imagemFile: File) => {
    const imagem = await toBase64(imagemFile);
    return apiClient.post('/produtos', { nome, tipo, imagem });
};
export const updateProduto = async (id: number, nome: string, tipo: string, imagemFile?: File) => {
    let imagem;
    if (imagemFile) {
        imagem = await toBase64(imagemFile);
    }
    return apiClient.put(`/produtos/${id}`, { nome, tipo, imagem });
};