import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    images: {
        dangerouslyAllowSVG: true,
        contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",

        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'img.shields.io',
                port: '',
                pathname: '/**',
            },
            // --- ADICIONE ESTE NOVO BLOCO ---
            // Autoriza o Next.js a carregar imagens do seu backend local
            {
                protocol: 'http',
                hostname: 'localhost',
                port: '8080',
                pathname: '/api/**', // Permite qualquer imagem vinda da sua API
            },
            // ------------------------------------
        ],
    },
};

export default nextConfig;