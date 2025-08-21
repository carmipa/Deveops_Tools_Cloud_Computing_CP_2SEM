'use client';

import React, { FormEvent } from "react";
import dynamic from "next/dynamic";
import Image from 'next/image';
import { FaGithub, FaWhatsapp } from "react-icons/fa"; // NOVO: Importa o ícone do WhatsApp
import { User, Mail, MapPin, Send, MessageSquare } from "lucide-react";

// Importa o mapa de forma dinâmica para otimização
const LeafletMap = dynamic(() => import('@/components/features/LeafletMap'), {
    ssr: false,
    loading: () => <div className="h-full w-full flex items-center justify-center bg-gray-200"><p>Carregando mapa...</p></div>
});

// ALTERADO: Interface atualizada para incluir o telefone
interface TeamMember {
    name: string;
    rm: string;
    email: string;
    githubUser: string;
    githubLink: string;
    photoUrl: string;
    phone: string; // NOVO
}

// ALTERADO: Array completo com todos os membros e seus telefones
const teamMembers: TeamMember[] = [
    {
        name: "Arthur Bispo", rm: "RM557568", email: "rm557568@fiap.com.br",
        githubUser: "ArthurBispo00", githubLink: "https://github.com/ArthurBispo00", photoUrl: "/fotos-equipe/arthur.jpg",
        phone: "(11) 99145-6219"
    },
    {
        name: "Francesco Di Benedetto", rm: "RM557313", email: "rm557313@fiap.com.br",
        githubUser: "FrancescoDiBenedetto", githubLink: "https://github.com/FrancescoDiBenedetto", photoUrl: "/fotos-equipe/francesco.jpeg",
        phone: "(11) 97462-2789"
    },
    {
        name: "Julia Monteiro", rm: "RM557023", email: "rm557023@fiap.com.br",
        githubUser: "jliamonteiro", githubLink: "https://github.com/jliamonteiro", photoUrl: "/fotos-equipe/julia.jpeg",
        phone: "(11) 95599-3362"
    },
    {
        name: "Lucas de Assis Fialho", rm: "RM557884", email: "rm557884@fiap.com.br",
        githubUser: "lucasdafialho", githubLink: "https://github.com/lucasdafialho", photoUrl: "/fotos-equipe/lucas.jpeg",
        phone: "(11) 94783-5725"
    },
    {
        name: "João Paulo Moreira", rm: "RM557808", email: "rm557808@fiap.com.br",
        githubUser: "joao1015", githubLink: "https://github.com/joao1015", photoUrl: "/fotos-equipe/joao.jpg",
        phone: "(11) 98391-1385"
    },
    {
        name: "Paulo André Carminati", rm: "RM557881", email: "rm557881@fiap.com.br",
        githubUser: "carmipa", githubLink: "https://github.com/carmipa", photoUrl: "/fotos-equipe/paulo.jpg",
        phone: "(11) 97669-2633" // Adicionado telefone para o Paulo
    },
    {
        name: "Sofia Andrade Petruk", rm: "RM556585", email: "rm556585@fiap.com.br",
        githubUser: "sofiapetruk", githubLink: "https://github.com/sofiapetruk", photoUrl: "/fotos-equipe/sofia.jpeg",
        phone: "(11) 99170-7529"
    },
];

// Função para abrir o Gmail em uma nova aba
const openGmailCompose = (to: string, subject?: string, body?: string) => {
    const params = new URLSearchParams();
    params.append("view", "cm");
    params.append("fs", "1");
    params.append("to", encodeURIComponent(to));
    if (subject) params.append("su", encodeURIComponent(subject));
    if (body) params.append("body", encodeURIComponent(body));
    const gmailUrl = `https://mail.google.com/mail/?${params.toString()}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
};

export default function FaleConoscoPage() {
    const fiapPaulista: [number, number] = [-23.56177, -46.65878];

    const handleContactSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.target as HTMLFormElement);
        const name = formData.get('name') as string;
        const emailFrom = formData.get('email') as string;
        const message = formData.get('message') as string;
        const subject = `Contato via Projeto VestJá - ${name}`;
        const body = `Nome: ${name}\nEmail para Contato: ${emailFrom}\n\nMensagem:\n${message}`;
        openGmailCompose(teamMembers[0].email, subject, body);
        (e.target as HTMLFormElement).reset();
        alert("Seu cliente de e-mail (Gmail) foi aberto com a mensagem pronta para ser enviada. Por favor, verifique.");
    };

    return (
        <div className="container mx-auto p-4 md:p-8 space-y-16">

            <section>
                <h2 className="text-3xl font-bold text-center mb-10 flex items-center justify-center gap-3">
                    <User size={32} /> Nossa Equipe
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
                    {teamMembers.map((member) => (
                        <div key={member.rm} className="bg-white p-4 rounded-xl shadow-lg flex flex-col items-center text-center transition-transform hover:-translate-y-2">
                            <Image
                                src={member.photoUrl}
                                alt={`Foto de ${member.name}`}
                                width={100}
                                height={100}
                                className="rounded-full object-cover border-4 border-brand-primary mb-4"
                            />
                            <h3 className="text-md font-semibold text-gray-800 h-10 flex items-center">{member.name}</h3>
                            <p className="text-xs text-gray-500 mb-4">RM: {member.rm}</p>
                            <div className="flex flex-col items-center gap-2 text-sm">
                                <a href={member.githubLink} target="_blank" rel="noopener noreferrer" title={`Perfil de ${member.name} no GitHub`}>
                                    <Image
                                        src={`https://img.shields.io/badge/GitHub-${member.githubUser}-blue?style=for-the-badge&logo=github`}
                                        alt={`GitHub ${member.githubUser} Shield`}
                                        width={120}
                                        height={28}
                                    />
                                </a>
                                <a href="#" onClick={(e) => { e.preventDefault(); openGmailCompose(member.email, `Contato para ${member.name}`); }} className="text-brand-primary hover:underline flex items-center gap-1.5 text-xs">
                                    <Mail size={14} /> Contato via E-mail
                                </a>
                                {/* NOVO: Link para o WhatsApp */}
                                <a href={`https://wa.me/55${member.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="text-green-600 hover:underline flex items-center gap-1.5 text-xs">
                                    <FaWhatsapp size={14} /> Chamar no WhatsApp
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                <div>
                    <h2 className="text-3xl font-bold mb-6 flex items-center gap-3"><MessageSquare size={32} /> Fale Conosco</h2>
                    <form onSubmit={handleContactSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Seu Nome</label>
                            <input type="text" id="name" name="name" className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary" required />
                        </div>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Seu E-mail</label>
                            <input type="email" id="email" name="email" className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary" required />
                        </div>
                        <div>
                            <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">Sua Mensagem</label>
                            <textarea id="message" name="message" rows={5} className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary" required></textarea>
                        </div>
                        <div className="text-left">
                            <button type="submit" className="bg-brand-primary text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2">
                                Enviar via Gmail <Send size={16} />
                            </button>
                        </div>
                    </form>
                </div>

                <div>
                    <h2 className="text-3xl font-bold mb-6 flex items-center gap-3"><MapPin size={32} /> Nossa Localização</h2>
                    <div className="h-80 w-full rounded-lg overflow-hidden shadow-lg border">
                        <LeafletMap position={fiapPaulista} zoom={17} markerText="FIAP - Av. Paulista" />
                    </div>
                    <p className="text-gray-600 mt-3 text-sm">Av. Paulista, 1106 - 7º andar - Bela Vista, São Paulo - SP</p>
                </div>
            </section>
        </div>
    );
}