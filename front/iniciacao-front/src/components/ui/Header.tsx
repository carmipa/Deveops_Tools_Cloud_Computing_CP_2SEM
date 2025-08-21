// src/components/ui/Header.tsx
'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

// Array de navegação com os links corretos e finais
const navLinks = [
    {
        label: 'Clientes',
        sublinks: [
            { href: '/clientes', label: 'Clientes 1 (CRUD)' },
            { href: '/clientes-ia', label: 'Cliente 2 (Cadastro IA - Corpo)' },
            { href: '/clientes-ia-rosto', label: 'Cliente 3 (Cadastro IA - Rosto)' },
        ],
    },
    { href: '/produtos', label: 'Produtos' },
    {
        label: 'Provadores',
        sublinks: [
            { href: '/provador-konva', label: 'Provador 1 (Canvas)' },
            { href: '/provador-ia', label: 'Provador 2 (IA)' },
        ],
    },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/fale-conosco', label: 'Fale Conosco' },
];

export default function Header() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [openMobileSubmenu, setOpenMobileSubmenu] = useState<string | null>(null);

    return (
        <header className="bg-white shadow-md w-full sticky top-0 z-50">
            <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
                <Link href="/" className="text-2xl font-bold text-brand-primary">
                    Projeto VestJá
                </Link>

                <div className="hidden md:flex items-center space-x-2">
                    {navLinks.map((link) => (
                        link.sublinks ? (
                            <div key={link.label} className="relative group -my-4 py-4">
                                <button className="flex items-center gap-1 text-gray-700 hover:text-brand-primary transition-colors px-2">
                                    {link.label}
                                    <ChevronDown size={16} className="transition-transform group-hover:rotate-180" />
                                </button>
                                <div className="absolute left-0 top-full w-64 bg-white rounded-md shadow-lg py-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 invisible group-hover:visible">
                                    {link.sublinks.map(sublink => (
                                        <Link key={sublink.href} href={sublink.href} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                            {sublink.label}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <Link key={link.href!} href={link.href!} className="text-gray-700 hover:text-brand-primary transition-colors px-2 py-4">
                                {link.label}
                            </Link>
                        )
                    ))}
                </div>

                <div className="md:hidden">
                    <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-gray-700 focus:outline-none">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={!isMobileMenuOpen ? "M4 6h16M4 12h16m-7 6h7" : "M6 18L18 6M6 6l12 12"}></path>
                        </svg>
                    </button>
                </div>
            </nav>

            {isMobileMenuOpen && (
                <div className="md:hidden px-4 pb-4 border-t">
                    {navLinks.map((link) => (
                        <div key={link.label} className="py-1">
                            {link.sublinks ? (
                                <div>
                                    <button onClick={() => setOpenMobileSubmenu(openMobileSubmenu === link.label ? null : link.label)} className="w-full flex justify-between items-center py-2 text-gray-700 font-semibold">
                                        <span>{link.label}</span>
                                        <ChevronDown size={20} className={`transition-transform ${openMobileSubmenu === link.label ? 'rotate-180' : ''}`} />
                                    </button>
                                    {openMobileSubmenu === link.label && (
                                        <div className="pl-4 border-l-2 border-gray-200">
                                            {link.sublinks.map(sublink => (
                                                <Link key={sublink.href} href={sublink.href} onClick={() => setIsMobileMenuOpen(false)} className="block py-2 text-gray-600 hover:bg-gray-100 rounded">
                                                    {sublink.label}
                                                </Link>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <Link href={link.href!} onClick={() => setIsMobileMenuOpen(false)} className="block py-2 text-gray-700 hover:bg-gray-100 rounded font-semibold">
                                    {link.label}
                                </Link>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </header>
    );
}