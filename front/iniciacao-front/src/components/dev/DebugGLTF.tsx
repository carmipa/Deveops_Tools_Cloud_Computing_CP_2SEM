'use client';
import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
// se quiser clonar preservando esqueleto: import { SkeletonUtils } from 'three-stdlib';

type Props = { url: string; downloadJson?: boolean };

export default function DebugGLTF({ url, downloadJson = true }: Props) {
    const { scene } = useGLTF(url);

    // Se seu modelo tiver esqueleto, é mais seguro clonar com SkeletonUtils:
    // const cloned = useMemo(() => SkeletonUtils.clone(scene), [scene]);
    const cloned = useMemo(() => scene.clone(true), [scene]);

    useEffect(() => {
        const bones: string[] = [];
        const skinnedMeshes: Array<{ name: string; skeletonBones: string[] }> = [];
        const morphs: Array<{ mesh: string; keys: string[] }> = [];
        const meshes: string[] = [];

        cloned.traverse((obj) => {
            if ((obj as any).isBone) bones.push(obj.name);
            if ((obj as THREE.Mesh).isMesh) meshes.push(obj.name);

            const sm = obj as unknown as THREE.SkinnedMesh;
            if ((sm as any).isSkinnedMesh && sm.skeleton) {
                skinnedMeshes.push({
                    name: sm.name || '(SkinnedMesh)',
                    skeletonBones: sm.skeleton.bones.map((b) => b.name),
                });
            }

            const mesh = obj as THREE.Mesh;
            if (mesh.morphTargetDictionary) {
                morphs.push({
                    mesh: mesh.name || '(Mesh)',
                    keys: Object.keys(mesh.morphTargetDictionary),
                });
            }
        });

        // Bounding box/tamanho
        const box = new THREE.Box3().setFromObject(cloned);
        const size = new THREE.Vector3();
        box.getSize(size);

        const report = {
            url,
            boxMin: box.min.toArray(),
            boxMax: box.max.toArray(),
            size: size.toArray(),
            meshes,
            bones,
            skinnedMeshes,
            morphs,
        };

        console.group(`[GLTF Debug] ${url}`);
        console.log('Box min/max:', report.boxMin, report.boxMax, 'size:', report.size);
        console.log('Meshes:', report.meshes);
        console.log('Bones:', report.bones);
        console.log('SkinnedMeshes:', report.skinnedMeshes);
        console.log('MorphTargets:', report.morphs);
        console.groupEnd();

        if (downloadJson) {
            const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'gltf-debug.json';
            a.click();
            URL.revokeObjectURL(a.href);
        }
    }, [cloned, url, downloadJson]);

    return null; // só para debug
}
