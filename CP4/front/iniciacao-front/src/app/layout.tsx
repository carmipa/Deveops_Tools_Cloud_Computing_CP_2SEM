import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/ui/Header'; // <-- CAMINHO CORRIGIDO
import 'leaflet/dist/leaflet.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: 'Iniciação Científica - Projeto VestJá',
    description: 'Projeto de Iniciação Científica para o VestJá com Next.js e Spring Boot.',
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="pt-BR">
        <body className={`${inter.className} bg-gray-50 text-gray-900`}>
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow">
                {children}
            </main>
            <footer className="bg-gray-800 text-white text-center p-4">
                Iniciação Científica - Projeto VestJá - 2025 FIAP
            </footer>
        </div>
        </body>
        </html>
    );
}