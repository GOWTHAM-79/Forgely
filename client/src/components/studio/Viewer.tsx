import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Stage, Grid, TransformControls, GizmoHelper, GizmoViewport, Html } from '@react-three/drei';
import { Suspense, useEffect, useRef, useState, useCallback } from 'react';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Line } from '@react-three/drei';
import { ErrorBoundary } from '../common/ErrorBoundary';

export type Primitive = {
  id: string;
  type: 'box' | 'sphere' | 'cylinder' | 'torus' | 'cone' | 'capsule' | 'mesh';
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
  rotation?: [number, number, number];
  url?: string;
  metalness?: number;
  roughness?: number;
  wireframe?: boolean;
  metadata?: {
    id: string;
    name: string;
    type: string;
    materialName?: string;
    editable: boolean;
    assembly?: {
      group: string;
      explodeDirection: [number, number, number];
      explodeDistance: number;
      isInternal: boolean;
      assemblyOrder: number;
    }
  }
};

interface ViewerProps {
  primitives: Primitive[];
  wireframeMode?: boolean;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onUpdate?: (updates: Partial<Primitive>) => void;
  transformMode?: 'translate' | 'rotate' | 'scale';
  onModeChange?: (mode: 'translate' | 'rotate' | 'scale') => void;
  editMode?: boolean;
  assemblyMode?: boolean;
  explodeAmount?: number;
  hiddenParts?: Set<string>;
  showLabels?: boolean;
  showDimensions?: boolean;
  measurementMode?: boolean;
}

// Safe GLTF model loader - won't crash the app
const SafeGltfModel = ({ url, id, onSelect }: { url: string, id: string, onSelect?: (id: string | null) => void }) => {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        const loadedScene = gltf.scene;
        loadedScene.visible = true;

        // Auto-scale and center
        const box = new THREE.Box3().setFromObject(loadedScene);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z);
        if (maxDim > 0) {
          const s = 3 / maxDim;
          loadedScene.scale.set(s, s, s);
          const center = new THREE.Vector3();
          box.getCenter(center);
          loadedScene.position.set(-center.x * s, -center.y * s, -center.z * s);
        }

        loadedScene.traverse((child: THREE.Object3D) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        setScene(loadedScene);
        setError(null);
      },
      undefined,
      (err) => {
        console.error('GLTF load failed:', url, err);
        setError('Failed to load model');
      }
    );
  }, [url]);

  if (error) {
    return (
      <mesh onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect?.(id); }}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ef4444" wireframe />
        <Html distanceFactor={10} position={[0, 1.2, 0]} center>
          <div style={{ background: 'rgba(239,68,68,0.9)', color: 'white', padding: '4px 8px', borderRadius: '6px', fontSize: '10px', whiteSpace: 'nowrap', pointerEvents: 'none' }}>
            ⚠ Load failed
          </div>
        </Html>
      </mesh>
    );
  }

  if (!scene) {
    return (
      <mesh>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color="#6366f1" wireframe opacity={0.5} transparent />
      </mesh>
    );
  }

  return (
    <primitive 
      object={scene} 
      onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect?.(id); }}
    />
  );
};

// Reusable vectors to eliminate memory churn & GC pauses during animation
const _tempOffset = new THREE.Vector3();
const _tempDir = new THREE.Vector3();

const SinglePrimitive = ({ p, isSelected, onSelect, onUpdate, transformMode, wireframeMode, editMode, assemblyMode, explodeAmount, showLabels, showDimensions }: { p: Primitive, isSelected: boolean, onSelect?: (id: string | null) => void, onUpdate?: (updates: Partial<Primitive>) => void, transformMode?: 'translate' | 'rotate' | 'scale', wireframeMode: boolean, editMode: boolean, assemblyMode: boolean, explodeAmount: number, showLabels: boolean, showDimensions: boolean }) => {
    const baseGroupRef = useRef<THREE.Group>(null);
    const explodeGroupRef = useRef<THREE.Group>(null);

    useFrame(() => {
        if (!explodeGroupRef.current) return;
        
        _tempOffset.set(0, 0, 0);
        
        if (assemblyMode && p.metadata?.assembly) {
            const dir = p.metadata.assembly.explodeDirection;
            const dist = p.metadata.assembly.explodeDistance;
            _tempDir.set(dir[0], dir[1], dir[2]);
            if (_tempDir.lengthSq() > 0) {
                _tempDir.normalize();
                _tempOffset.copy(_tempDir).multiplyScalar(dist * (explodeAmount / 100));
            }
        }
        
        // Only interpolate when needed to save CPU cycles
        if (explodeGroupRef.current.position.distanceToSquared(_tempOffset) > 0.00001) {
            explodeGroupRef.current.position.lerp(_tempOffset, 0.12);
        }
    });

    const meshProps = {
        castShadow: true,
        receiveShadow: true,
        onClick: (e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation();
            if (onSelect) onSelect(p.id);
        }
    };

    let geometry = null;
    switch (p.type) {
        case 'box': geometry = <boxGeometry />; break;
        case 'sphere': geometry = <sphereGeometry args={[0.5, 32, 32]} />; break;
        case 'cylinder': geometry = <cylinderGeometry args={[0.5, 0.5, 1, 32]} />; break;
        case 'torus': geometry = <torusGeometry args={[0.5, 0.05, 16, 100]} />; break;
        case 'cone': geometry = <coneGeometry args={[0.5, 1, 32]} />; break;
        case 'capsule': geometry = <capsuleGeometry args={[0.5, 1, 4, 16]} />; break;
    }

    const sizeStr = `${p.scale[0].toFixed(1)}×${p.scale[1].toFixed(1)}×${p.scale[2].toFixed(1)}`;

    const material = (
      <meshStandardMaterial 
        color={p.color} 
        metalness={p.metalness ?? 0.35} 
        roughness={p.roughness ?? 0.35} 
        wireframe={wireframeMode || p.wireframe}
        envMapIntensity={1.2}
      />
    );

    const primitiveContent = p.type === 'mesh' && p.url ? (
        <SafeGltfModel url={p.url} id={p.id} onSelect={onSelect} />
    ) : (
        <mesh {...meshProps}>
            {geometry}
            {material}
            {assemblyMode && showLabels && p.metadata?.name && !showDimensions && (
                <Html distanceFactor={10} position={[0, 1, 0]} center>
                    <div style={{ background: 'rgba(10,14,26,0.85)', color: '#818cf8', padding: '3px 8px', borderRadius: '6px', fontSize: '10px', border: '1px solid rgba(99,102,241,0.3)', pointerEvents: 'none', whiteSpace: 'nowrap', fontWeight: 500 }}>
                        {p.metadata.name}
                    </div>
                </Html>
            )}
            {showDimensions && (
                <Html distanceFactor={10} position={[0, 0, 0]} center>
                    <div style={{ background: 'rgba(99,102,241,0.85)', color: '#fff', padding: '3px 8px', borderRadius: '6px', fontSize: '10px', pointerEvents: 'none', whiteSpace: 'nowrap', fontWeight: 600 }}>
                        {sizeStr}
                    </div>
                </Html>
            )}
        </mesh>
    );

    return (
        <>
            <group 
                ref={baseGroupRef} 
                position={p.position} 
                rotation={p.rotation || [0, 0, 0]} 
                scale={p.scale}
            >
                <group ref={explodeGroupRef}>
                    {primitiveContent}
                </group>
            </group>
            
            {isSelected && editMode && p.metadata?.editable !== false && baseGroupRef.current && onUpdate && (
                <TransformControls 
                    object={baseGroupRef.current} 
                    mode={transformMode || 'translate'} 
                    onMouseUp={() => {
                        if (baseGroupRef.current) {
                            const obj = baseGroupRef.current;
                            onUpdate({
                                position: [obj.position.x, obj.position.y, obj.position.z],
                                rotation: [obj.rotation.x, obj.rotation.y, obj.rotation.z],
                                scale: [obj.scale.x, obj.scale.y, obj.scale.z]
                            });
                        }
                    }} 
                />
            )}
        </>
    );
};

export default function Viewer({ primitives, wireframeMode = false, selectedId, onSelect, onUpdate, transformMode = 'translate', onModeChange, editMode = false, assemblyMode = false, explodeAmount = 50, hiddenParts = new Set(), showLabels = false, showDimensions = false, measurementMode = false }: ViewerProps) {
  const exportGroupRef = useRef<THREE.Group>(null);
  const [measurePoints, setMeasurePoints] = useState<THREE.Vector3[]>([]);

  useEffect(() => {
    if (!measurementMode) {
      setMeasurePoints([]);
    }
  }, [measurementMode]);

  const handlePointerDown = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!measurementMode) return;
    e.stopPropagation();
    const point = e.point;
    setMeasurePoints(prev => {
      if (prev.length >= 2) return [point];
      return [...prev, point];
    });
  }, [measurementMode]);

  useEffect(() => {
    const handleExport = (e: Event) => {
        const customEvent = e as CustomEvent;
        if (!exportGroupRef.current) return;
        const format = customEvent.detail.format;
        
        if (format === 'gltf') {
            const exporter = new GLTFExporter();
            exporter.parse(
                exportGroupRef.current,
                (gltf) => {
                    const blob = new Blob([JSON.stringify(gltf)], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.style.display = 'none';
                    link.href = url;
                    link.download = 'model.gltf';
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    URL.revokeObjectURL(url);
                },
                (error) => { console.error('Export error:', error); },
                { binary: false }
            );
        } else if (format === 'stl') {
            const exporter = new STLExporter();
            const result = exporter.parse(exportGroupRef.current);
            const blob = new Blob([result], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.style.display = 'none';
            link.href = url;
            link.download = 'model.stl';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }
    };
    window.addEventListener('export-model', handleExport);
    return () => window.removeEventListener('export-model', handleExport);
  }, []);

  // Keyboard shortcuts for mode
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!editMode) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'g') onModeChange?.('translate');
      if (e.key === 'r') onModeChange?.('rotate');
      if (e.key === 's') onModeChange?.('scale');
      if (e.key === 'Escape') onSelect?.(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSelect, onModeChange, editMode]);

  return (
    <div className="canvas-container" style={{ width: '100%', height: '100%', position: 'relative' }}>
      <ErrorBoundary>
        <Canvas 
          shadows 
          dpr={[1, 1.5]} 
          camera={{ position: [12, 10, 12], fov: 25 }} 
          onPointerMissed={() => onSelect?.(null)}
          gl={{ powerPreference: 'high-performance', antialias: true, alpha: false }}
        >
          <color attach="background" args={['#0d1117']} />
          <Suspense fallback={null}>
            <axesHelper args={[5]} />
            
            <Stage environment="studio" intensity={0.9} adjustCamera={false} shadows={{ type: 'contact', opacity: 0.4, blur: 2 }} preset="rembrandt">
              <group ref={exportGroupRef} onPointerDown={measurementMode ? handlePointerDown : undefined}>
                {(primitives || []).filter(p => !hiddenParts.has(p.id)).map((p) => {
                    const isSelected = p.id === selectedId;
                    return (
                      <SinglePrimitive 
                          key={`prim-${p.id}`} 
                          p={p} 
                          isSelected={isSelected} 
                          onSelect={onSelect} 
                          onUpdate={onUpdate}
                          transformMode={transformMode}
                          wireframeMode={wireframeMode}
                          editMode={editMode}
                          assemblyMode={assemblyMode}
                          explodeAmount={explodeAmount}
                          showLabels={showLabels}
                          showDimensions={showDimensions}
                      />
                    );
                })}
              </group>
            </Stage>

            {measurementMode && measurePoints.length > 0 && (
              <group>
                {measurePoints.map((pt, i) => (
                  <mesh key={i} position={pt}>
                    <sphereGeometry args={[0.15, 16, 16]} />
                    <meshBasicMaterial color="#ef4444" />
                  </mesh>
                ))}
                {measurePoints.length === 2 && (
                  <>
                    <Line 
                      points={[measurePoints[0], measurePoints[1]]} 
                      color="#ef4444" 
                      lineWidth={2} 
                    />
                    <Html position={measurePoints[0].clone().lerp(measurePoints[1], 0.5)}>
                      <div style={{ background: 'rgba(239,68,68,0.9)', color: 'white', padding: '4px 10px', borderRadius: '6px', whiteSpace: 'nowrap', pointerEvents: 'none', fontSize: '11px', fontWeight: 600 }}>
                        {measurePoints[0].distanceTo(measurePoints[1]).toFixed(2)} units
                      </div>
                    </Html>
                  </>
                )}
              </group>
            )}

            <Grid 
              infiniteGrid 
              fadeDistance={80} 
              cellColor="#1a2035" 
              sectionColor="#232d45" 
              sectionSize={1} 
              cellSize={0.5}
            />

            <GizmoHelper alignment="top-right" margin={[70, 70]}>
              <GizmoViewport axisColors={['#ef4444', '#22c55e', '#3b82f6']} labelColor="black" />
            </GizmoHelper>
          </Suspense>
          <OrbitControls makeDefault minDistance={5} maxDistance={50} enabled={!selectedId || !editMode || measurementMode} />
        </Canvas>
      </ErrorBoundary>
      
      {selectedId && editMode && (
          <div className="gizmo-hint">
            [G] Move &nbsp;·&nbsp; [R] Rotate &nbsp;·&nbsp; [S] Scale
          </div>
      )}
    </div>
  );
}
