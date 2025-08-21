// src/components/features/AvatarCanvas.tsx
'use client';

import React, { useMemo, useRef, useEffect, useLayoutEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { SkeletonUtils } from 'three-stdlib';

export interface AvatarConfig {
    altura: number;        // m
    larguraOmbros: number; // m
    tamanhoBarriga: number; // fator
    peso: number;          // kg
}

interface AvatarCanvasProps {
    config: AvatarConfig;
    faceImageUrl: string | null;
    clothingUrl: string | null;
}

const MODEL_URL = '/modelo3d/womenfemale_body_base_rigged.glb';

// bases
const BASE_MODEL_HEIGHT = 1.1849931872030341;
const BASE_AVATAR_ALTURA = 1.75;
const BASE_SHOULDERS = 0.55;
const BASE_PESO = 70;

const SHOULDER_X_OFFSET_PER_M = 0.50;
const BELLY_SCALE_CLAMP_MIN = 0.7;
const BELLY_SCALE_CLAMP_MAX = 1.6;

/* ---------- helpers ---------- */

function bindClothingToSkeleton(
    root: THREE.Object3D,
    targetSkeleton: THREE.Skeleton
) {
    const missing: string[] = [];
    const bound: string[] = [];

    root.traverse((o) => {
        const sm = o as THREE.SkinnedMesh;
        if (!(sm as any).isSkinnedMesh) return;

        // mapeia ossos por NOME (Mixamo mantém os nomes)
        const boneByName = new Map(targetSkeleton.bones.map((b) => [b.name, b]));
        const mappedBones: THREE.Bone[] = [];

        const srcBones = sm.skeleton.bones;
        for (const b of srcBones) {
            const match = boneByName.get(b.name);
            if (match) mappedBones.push(match as THREE.Bone);
            else {
                missing.push(b.name);
                // mantém o osso original se não achar — para não quebrar
                mappedBones.push(b as THREE.Bone);
            }
        }

        // usa as boneInverses do target se compatível; senão recalcula
        const inverses =
            targetSkeleton.boneInverses.length === mappedBones.length
                ? targetSkeleton.boneInverses
                : mappedBones.map((_) => new THREE.Matrix4().identity());

        const newSkeleton = new THREE.Skeleton(mappedBones, inverses);

        // mantém a bindMatrix atual da roupa
        sm.bind(newSkeleton, sm.bindMatrix);
        bound.push(sm.name || '(SkinnedMesh)');
    });

    if (process.env.NODE_ENV === 'development') {
        console.group('[Clothing] Rebind');
        console.log('Bound meshes:', bound);
        if (missing.length) console.warn('Missing bones in target:', missing);
        console.groupEnd();
    }
}

/* ---------- roupa (segue o esqueleto do avatar) ---------- */

function ClothingItem({
                          clothingUrl,
                          skeleton,
                      }: {
    clothingUrl: string;
    skeleton: THREE.Skeleton | null;
}) {
    const { scene } = useGLTF(clothingUrl);
    // clone correto (mantém skin, materiais, etc.)
    const cloned = useMemo(() => SkeletonUtils.clone(scene) as THREE.Object3D, [scene]);

    useLayoutEffect(() => {
        if (!skeleton) return;
        bindClothingToSkeleton(cloned, skeleton);
    }, [cloned, skeleton]);

    return <primitive object={cloned} position={[0, -0.01, 0]} />;
}

/* ---------- avatar ---------- */

function Mannequin({
                       config,
                       clothingUrl,
                   }: Omit<AvatarCanvasProps, 'faceImageUrl'>) {
    const { scene } = useGLTF(MODEL_URL);
    const cloned = useMemo(() => SkeletonUtils.clone(scene) as THREE.Object3D, [scene]);

    const rootRef = useRef<THREE.Group>(null!);

    // bones (do CLONE)
    const leftShoulderRef = useRef<THREE.Object3D | null>(null);
    const rightShoulderRef = useRef<THREE.Object3D | null>(null);
    const spine1Ref = useRef<THREE.Object3D | null>(null);
    const spine2Ref = useRef<THREE.Object3D | null>(null);

    // skeleton do avatar (primeiro SkinnedMesh que acharmos)
    const avatarSkeletonRef = useRef<THREE.Skeleton | null>(null);

    // config sem re-render
    const configRef = useRef(config);
    useEffect(() => { configRef.current = config; }, [config]);

    // coleta refs/bones/skeleton do CLONE
    useLayoutEffect(() => {
        if (!cloned) return;

        // encontra bones por nome
        leftShoulderRef.current  = cloned.getObjectByName('mixamorigLeftShoulder_08')  || null;
        rightShoulderRef.current = cloned.getObjectByName('mixamorigRightShoulder_032') || null;
        spine1Ref.current        = cloned.getObjectByName('mixamorigSpine1_03')        || null;
        spine2Ref.current        = cloned.getObjectByName('mixamorigSpine2_04')        || null;

        // pega o skeleton do primeiro SkinnedMesh
        avatarSkeletonRef.current = null;
        cloned.traverse((o) => {
            const sm = o as THREE.SkinnedMesh;
            if ((sm as any).isSkinnedMesh && sm.skeleton && !avatarSkeletonRef.current) {
                avatarSkeletonRef.current = sm.skeleton;
            }
            // normaliza materiais para Standard
            if ((o as THREE.Mesh).isMesh) {
                const mesh = o as THREE.Mesh;
                const m = mesh.material as any;
                if (!(m instanceof THREE.MeshStandardMaterial)) {
                    mesh.material = new THREE.MeshStandardMaterial({
                        color: m?.color ?? new THREE.Color(0xbb88ff),
                        roughness: 0.85,
                        metalness: 0.1,
                    });
                    if (Array.isArray(m)) m.forEach((mm) => mm?.dispose?.());
                    else m?.dispose?.();
                } else {
                    m.roughness = 0.85;
                    m.metalness = 0.1;
                }
            }
        });

        if (process.env.NODE_ENV === 'development') {
            console.group('[Avatar] Bones/Skeleton');
            console.log('LeftShoulder:', !!leftShoulderRef.current);
            console.log('RightShoulder:', !!rightShoulderRef.current);
            console.log('Spine1:', !!spine1Ref.current);
            console.log('Spine2:', !!spine2Ref.current);
            console.log('Has skeleton:', !!avatarSkeletonRef.current);
            console.groupEnd();
        }
    }, [cloned]);

    // box helper (dev)
    useEffect(() => {
        if (process.env.NODE_ENV !== 'development') return;
        if (!rootRef.current) return;
        const helper = new THREE.BoxHelper(rootRef.current, 0x00ff88);
        rootRef.current.add(helper);
        return () => {
            rootRef.current.remove(helper);
            (helper.geometry as any)?.dispose?.();
            (helper.material as any)?.dispose?.();
        };
    }, []);

    // aplica customização (grupo + bones)
    useFrame(() => {
        const g = rootRef.current;
        if (!g) return;

        const c = configRef.current;

        // escala global (altura/peso)
        const compat = BASE_AVATAR_ALTURA / BASE_MODEL_HEIGHT;
        const sy = (c.altura / BASE_AVATAR_ALTURA) * compat;
        const sxz = THREE.MathUtils.clamp(c.peso / BASE_PESO, 0.7, 1.6);

        g.scale.set(sxz, sy, sxz);

        // pé no chão
        g.position.y = 0;
        const box = new THREE.Box3().setFromObject(g);
        if (isFinite(box.min.y)) g.position.y -= box.min.y;

        // ombros (X simétrico)
        const deltaShoulders = c.larguraOmbros - BASE_SHOULDERS;
        const xOffset = deltaShoulders * SHOULDER_X_OFFSET_PER_M;
        if (leftShoulderRef.current)  leftShoulderRef.current.position.x  = Math.max(0,  xOffset);
        if (rightShoulderRef.current) rightShoulderRef.current.position.x = Math.min(0, -xOffset);

        // barriga (escala XZ na coluna)
        const belly = THREE.MathUtils.clamp(c.tamanhoBarriga, BELLY_SCALE_CLAMP_MIN, BELLY_SCALE_CLAMP_MAX);
        if (spine1Ref.current) { spine1Ref.current.scale.x = belly; spine1Ref.current.scale.z = belly; }
        if (spine2Ref.current) { spine2Ref.current.scale.x = belly; spine2Ref.current.scale.z = belly; }

        // debug: cor muda com peso (prova de reação)
        cloned.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
                const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
                if (!mat || !(mat as any).isMeshStandardMaterial) return;
                const t = THREE.MathUtils.clamp((c.peso - 50) / (120 - 50), 0, 1);
                mat.color.setRGB(1 * t + 0.2 * (1 - t), 0.2, 1 * (1 - t) + 0.2 * t);
            }
        });
    });

    return (
        <group ref={rootRef}>
            {/* avatar clonado (com skeleton próprio) */}
            <primitive object={cloned} />
            {/* roupa, se houver, re-vinculada ao mesmo skeleton do avatar */}
            {clothingUrl && (
                <ClothingItem
                    clothingUrl={clothingUrl}
                    skeleton={avatarSkeletonRef.current}
                />
            )}
        </group>
    );
}

/* ---------- canvas ---------- */

export default function AvatarCanvas({
                                         config,
                                         faceImageUrl,
                                         clothingUrl,
                                     }: AvatarCanvasProps) {
    return (
        <div className="w-full h-full bg-gray-200 rounded-lg border shadow-inner">
            <Canvas camera={{ position: [0, 1.6, 3], fov: 50 }}>
                <ambientLight intensity={0.6} />
                <directionalLight position={[2, 4, 2]} intensity={0.8} />

                <React.Suspense fallback={null}>
                    <Mannequin config={config} clothingUrl={clothingUrl} />
                </React.Suspense>

                <OrbitControls target={[0, 1.0, 0]} />

                {/* piso */}
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
                    <planeGeometry args={[8, 8]} />
                    <meshStandardMaterial color="#222" />
                </mesh>

                {process.env.NODE_ENV === 'development' ? <axesHelper args={[1.5]} /> : null}
            </Canvas>
        </div>
    );
}

useGLTF.preload(MODEL_URL);
