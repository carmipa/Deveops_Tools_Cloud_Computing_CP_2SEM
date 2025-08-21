import Link from 'next/link';
import { Users, Package, LayoutDashboard } from 'lucide-react';

export default function HomePage() {
  return (
      <div className="space-y-12 md:space-y-16 py-12 md:py-16">

        {/* Seção Principal (Hero) */}
        <section className="container mx-auto px-6">
          <div className="bg-brand-dark text-white rounded-xl shadow-lg p-12 md:p-20 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Iniciação Científica: Projeto VestJá</h1>
            <p className="max-w-3xl mx-auto text-lg text-gray-300">
              Uma aplicação full-stack para gerenciamento de Clientes e Produtos para o ecossistema VestJá.
            </p>
          </div>
        </section>

        {/* Seção Sobre o Projeto */}
        <section className="container mx-auto px-6">
          <div className="bg-white p-8 md:p-12 rounded-xl shadow-lg">
            <h2 className="text-3xl font-bold text-center mb-4">Sobre o Projeto</h2>
            <p className="max-w-3xl mx-auto text-center text-gray-600">
              Este sistema demonstra a integração entre um backend Java/Spring Boot e um frontend Next.js, implementando operações CRUD para as entidades de Cliente e Produto.
            </p>
          </div>
        </section>

        {/* Seção de Funcionalidades */}
        <section className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Módulos Principais</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">

            <Link href="/clientes" className="bg-white p-8 rounded-xl shadow-lg text-center hover:-translate-y-2 transition-transform flex flex-col items-center">
              <Users size={48} className="text-brand-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Gerenciar Clientes</h3>
              <p className="text-gray-600">CRUD completo para visualização, cadastro, edição e remoção de clientes.</p>
            </Link>

            <Link href="/produtos" className="bg-white p-8 rounded-xl shadow-lg text-center hover:-translate-y-2 transition-transform flex flex-col items-center">
              <Package size={48} className="text-brand-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Gerenciar Produtos</h3>
              <p className="text-gray-600">CRUD completo para visualização, cadastro, edição e remoção de produtos.</p>
            </Link>

            <Link href="/dashboard" className="bg-white p-8 rounded-xl shadow-lg text-center hover:-translate-y-2 transition-transform flex flex-col items-center">
              <LayoutDashboard size={48} className="text-brand-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">Dashboard</h3>
              <p className="text-gray-600">Visualize dados e estatísticas sobre os cadastros da aplicação.</p>
            </Link>

          </div>
        </section>

      </div>
  );
}