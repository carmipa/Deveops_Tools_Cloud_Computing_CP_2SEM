# 🌐 VestJá – Frontend Detalhado (Next.js 15)

![Next.js 15](https://img.shields.io/badge/Next.js-15-black?logo=next.js&style=for-the-badge)
![React 18](https://img.shields.io/badge/React-18-61DAFB?logo=react&style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?logo=typescript&style=for-the-badge)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&style=for-the-badge)
![Turbopack](https://img.shields.io/badge/Turbopack-Rust-orange?style=for-the-badge)
![Axios](https://img.shields.io/badge/Axios-0.27.x-5A29E4?style=for-the-badge)
![MediaPipe](https://img.shields.io/badge/MediaPipe-E46B12?style=for-the-badge)
![Konva](https://img.shields.io/badge/React--Konva-41C5E5?style=for-the-badge)

> **Versão 1.3** · _16/06/2025_  
> **Propósito:** documentação minuciosa do frontend, cobrindo arquitetura, código, performance, acessibilidade, testes e práticas de produção.

---

## 📑 Sumário
- [🌐 VestJá – Frontend Detalhado (Next.js 15)](#-vestjá--frontend-detalhado-nextjs15)
  - [📑 Sumário](#-sumário)
  - [1. Visão Geral](#1-visãogeral)
  - [2. Ambiente \& Execução](#2-ambiente--execução)
  - [3. Visão de Arquitetura](#3-visão-de-arquitetura)
  - [4. Árvore de Arquivos](#4-árvore-de-arquivos)
  - [5. Rotas \& Páginas](#5-rotas--páginas)
  - [6. Componentes \& Hooks](#6-componentes--hooks)
    - [6.1 UI Pura](#61-ui-pura)
      - [Header.tsx](#headertsx)
      - [Modal.tsx](#modaltsx)
    - [6.2 Formulários](#62-formulários)
      - [ClientForm.tsx](#clientformtsx)
    - [6.3 Funcionalidades Complexas](#63-funcionalidades-complexas)
      - [LeafletMap.tsx](#leafletmaptsx)
      - [VirtualTryOnCanvas.tsx](#virtualtryoncanvastsx)
    - [6.4 Custom Hooks](#64-custom-hooks)
      - [useImage (src/lib/useImage.ts)](#useimage-srclibuseimagets)
  - [7. Integração com API](#7-integração-com-api)
  - [8. IA \& Canvas](#8-ia--canvas)
    - [8.1 Virtual Try‑On (react‑konva)](#81-virtual-tryon-reactkonva)
    - [8.2 Selfie Segmentation (MediaPipe)](#82-selfie-segmentation-mediapipe)
    - [8.3 Face Detection (MediaPipe)](#83-face-detection-mediapipe)
  - [9. Performance \& Otimizações](#9-performance--otimizações)
  - [10. Acessibilidade](#10-acessibilidade)
  - [11. Teste \& Qualidade](#11-teste--qualidade)
  - [12. Build \& Deploy](#12-build--deploy)
  - [13. Checklist de Produção](#13-checklist-de-produção)
  - [14. Contribuição \& Licença](#14-contribuição--licença)

---

## 1. Visão Geral
O frontend do VestJá é construído com **Next.js 15** + **React 18**, adotando **App Router** e **Server Components** quando possível.  
Objetivos:
- **Modularidade**: separação clara entre componentes de UI e lógica de negócio.  
- **Performance**: divisão automática de código, Turbopack para dev e `next/image` para otimização.  
- **UX Avançado**: modais focados, feedbacks visuais, Dark Mode pronto.  
- **IA in‑browser**: integração com MediaPipe e TensorFlow.js.

---

## 2. Ambiente & Execução
**Pré‑requisitos:** Node >= 20, npm/yarn, backend `localhost:8080`.  
```bash
git clone https://github.com/fiap-vestja/frontend.git
cd frontend
npm install
npm run dev            # dev com Turbopack: next dev --turbo
npm run build && npm start   # produção
```
**Env vars** (`.env.local`):  
```
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

---

## 3. Visão de Arquitetura
```mermaid
flowchart TB
  subgraph Frontend
    A[App Router] --> B[Pages]
    B --> C[Components]
    C --> D[UI] & E[Forms] & F[Features]
    C --> G[Hooks]
  end
```
* **App Router**: roteamento file‑based.  
* **Server vs Client**: define `"use client"` em componentes interativos; resto roda no servidor.

---

## 4. Árvore de Arquivos
```
src/
├─ app/
│  ├─ clientes/
│  │   └─ page.tsx
│  ├─ produtos/
│  ├─ clientes-ia/
│  ├─ clientes-ia-rosto/
│  ├─ provador-konva/
│  ├─ fale-conosco/
│  ├─ rosto-teste/
│  ├─ layout.tsx
│  └─ globals.css
├─ components/
│  ├─ ui/
│  │   ├─ Header.tsx
│  │   └─ Modal.tsx
│  ├─ forms/
│  │   ├─ ClientForm.tsx
│  │   └─ ProductForm.tsx
│  └─ features/
│      ├─ CameraComIA.tsx
│      ├─ FaceCapture.tsx
│      ├─ LeafletMap.tsx
│      └─ VirtualTryOnCanvas.tsx
└─ lib/
    └─ api.ts
```

---

## 5. Rotas & Páginas
- **/clientes** e **/produtos**: CRUD, grid responsivo, modais.  
- **/clientes-ia** e **/clientes-ia-rosto**: captura IA corpo/rosto antes de enviar.  
- **/provador-konva**: provador virtual.  
- **/fale-conosco**: equipe + mapa.  
- **/rosto-teste**: sandbox de FaceCapture.

---

## 6. Componentes & Hooks

### 6.1 UI Pura
#### Header.tsx
```tsx
export default function Header() {
  return (
    <nav className="bg-brand-primary">
      // links, hover dropdown com Tailwind group-hover
    </nav>
  );
}
```
- **Dropdown CSS-only**: `group-hover:opacity-100` + padding invisível para evitar flicker.

#### Modal.tsx
- **Portal** via `createPortal`.
- Foco preso (trap-focus) para acessibilidade.

### 6.2 Formulários
#### ClientForm.tsx
- usa **react-webcam** para foto simples.
- valida via HTML5 + erros inline.
```tsx
<form onSubmit={handleSubmit}>
  <input name="nome" required minLength={3}/>
  <input type="file" accept="image/*" onChange={handleFile}/>
</form>
```

### 6.3 Funcionalidades Complexas
#### LeafletMap.tsx
```tsx
const LeafletMap = dynamic(() => import('components/features/LeafletMap'), { ssr: false });
```
- Import dinâmico evita erro SSR.

#### VirtualTryOnCanvas.tsx
```tsx
const [image] = useImage(url);
return (
  <Stage width={...} height={...}>
    <Layer>
      <KonvaImage image={bg} />
      <KonvaImage image={obj} draggable />
      {selected && <Transformer nodes={[ref.current]} />}
    </Layer>
  </Stage>
);
```

### 6.4 Custom Hooks
#### useImage (src/lib/useImage.ts)
```ts
export function useImage(url: string) {
  const [img, setImg] = useState<HTMLImageElement>();
  useEffect(() => {
    const i = new Image();
    i.crossOrigin = 'Anonymous';
    i.src = url;
    i.onload = () => setImg(i);
    return () => setImg(undefined);
  }, [url]);
  return img;
}
```

---

## 7. Integração com API
**lib/api.ts** centraliza chamadas:
```ts
export async function getClientes() {
  return axios.get<ClientResponse[]>(`/clientes`);
}
```
- **Interceptadores**: inserir token, tratamento global de erro.

---

## 8. IA & Canvas

### 8.1 Virtual Try‑On (react‑konva)
- **Problema**: escolha entre Fabric.js x Konva → optou Konva por compatibilidade com React.  
- **Transformer** auto‑anexa handles ao elemento selecionado.

### 8.2 Selfie Segmentation (MediaPipe)
```tsx
const onResults = (results) => {
  drawImageMask(results.segmentationMask, canvasRef.current);
};
```
- globalCompositeOperation = 'source-in'.

### 8.3 Face Detection (MediaPipe)
```tsx
const onResults = (res) => {
  const box = res.detections[0].boundingBox;
  drawRect(box, ctx);
};
```
- **Crop**: usa canvas offscreen para exportar PNG.

---

## 9. Performance & Otimizações
- **Turbopack** para dev.  
- **PurgeCSS** JIT.  
- **next/image** para `<Image>` de assets grandes.  
- **Memo** (`React.memo`) em componentes estáticos.  
- **Chunk Splitting**: isolando libs pesadas (Leaflet, MediaPipe).

---

## 10. Acessibilidade
- **ARIA roles** em modais, botões.  
- **Keyboard**: tab‑index lógico, focus trap no modal.  
- **Labels** visíveis, texto alternativo em imagens.

---

## 11. Teste & Qualidade
- **unit**: React Testing Library (forms, buttons).  
- **e2e**: Cypress (fluxo CRUD + IA).  
- **lint**: ESLint + Prettier.

---

## 12. Build & Deploy
- Deploy Vercel (Serverless API routes para fallback).  
- **Environment**: `NEXT_PUBLIC_API_URL`, `NODE_ENV=production`.  
- **Edge Caching** via headers.

---

## 13. Checklist de Produção
- [ ] Lighthouse ≥ 90  
- [ ] 100% coverage em forms  
- [ ] SSR‑safe imports  
- [ ] Configuração CORS no backend  
- [ ] Logging de erros (Sentry)

---

## 14. Contribuição & Licença
- Siga **Conventional Commits**.  
- Abrir PRs para `main`.  
- MIT © Equipe VestJá.

