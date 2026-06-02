import React, { useRef, useEffect, Suspense } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Stage, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';

// A placeholder procedural geometry to represent a generated 3D model
function PlaceholderModel() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
    }
  });

  return (
    <mesh ref={meshRef} castShadow receiveShadow>
      <cylinderGeometry args={[1, 1, 3, 32]} />
      <meshStandardMaterial color="#3b82f6" metalness={0.5} roughness={0.2} />

      {/* Add some features to make it look industrial */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[1.2, 1.2, 0.2, 32]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.1} />
      </mesh>

      <mesh position={[0, -1.5, 0]} castShadow>
        <cylinderGeometry args={[1.5, 1.5, 0.2, 32]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.1} />
      </mesh>
    </mesh>
  );
}

function STLModel({ url }: { url: string }) {
  const geom = useLoader(STLLoader, url);

  useEffect(() => {
    if (geom) {
      geom.computeVertexNormals();
      geom.center();
    }
  }, [geom]);

  // Normalize scale so the model always fits the viewport regardless of real-world size
  const scale = React.useMemo(() => {
    if (!geom) return 1;
    geom.computeBoundingBox();
    const box = geom.boundingBox!;
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    return maxDim > 0 ? 3 / maxDim : 1;
  }, [geom]);

  return (
    <mesh geometry={geom} scale={scale} castShadow receiveShadow>
      <meshStandardMaterial color="#3b82f6" metalness={0.3} roughness={0.4} />
    </mesh>
  );
}

interface ThreeViewerProps {
  url?: string;
}

export default function ThreeViewer({ url }: ThreeViewerProps) {
  return (
    <div className="w-full h-full bg-slate-50 dark:bg-slate-900 relative rounded-xl overflow-hidden cursor-move">
      <Canvas shadows camera={{ position: [5, 4, 5], fov: 45 }} style={{ touchAction: 'none' }}>
        <color attach="background" args={['#f8fafc']} />

        <Stage intensity={0.5} environment="city" shadows="contact" adjustCamera={false}>
          <Suspense fallback={<PlaceholderModel />}>
            {url ? <STLModel url={url} /> : <PlaceholderModel />}
          </Suspense>
        </Stage>

        <Grid
          infiniteGrid
          fadeDistance={20}
          sectionColor="#94a3b8"
          cellColor="#cbd5e1"
          position={[0, -1.6, 0]}
        />

        <OrbitControls
          makeDefault
          autoRotate={!url}
          autoRotateSpeed={0.5}
        />
      </Canvas>

      <div className="absolute bottom-3 left-3 bg-white dark:bg-slate-900/80 backdrop-blur-sm border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 shadow-sm pointer-events-none">
        Drag to rotate • Scroll to zoom
      </div>
    </div>
  );
}
