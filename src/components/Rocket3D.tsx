import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { Stars } from '@react-three/drei';
import { interpolate } from 'remotion';

type RocketSceneProps = {
  frame: number;
  fps: number;
  width: number;
  height: number;
};

const RocketModel: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const t = frame / fps;
  // Launch lift-off starts at 19s
  const liftY = interpolate(t, [19, 25], [-0.4, 6.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shakeX = t >= 19 ? Math.sin(frame * 2.1) * 0.05 : 0;
  const spinY = t * 0.45;
  const flameScale =
    t >= 14
      ? 0.9 + 0.35 * Math.sin(frame * 0.9) + (t >= 19 ? 1.15 : 0)
      : 0.25 + 0.08 * Math.sin(frame * 0.5);

  // Highlight active part by scene timing
  const coneGlow = t >= 4 && t < 9 ? 0.5 : 0.05;
  const tankGlow = t >= 9 && t < 14 ? 0.45 : 0.04;
  const engineGlow = t >= 14 ? 0.75 : 0.12;

  return (
    <group position={[shakeX, liftY - 0.55, 0]} scale={0.78} rotation={[0.08, spinY, 0]}>
      {/* Nose Cone / Fairing */}
      <mesh position={[0, 2.55, 0]}>
        <coneGeometry args={[0.58, 1.35, 32]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={coneGlow}
          metalness={0.55}
          roughness={0.25}
        />
      </mesh>

      {/* Upper Payload Ring */}
      <mesh position={[0, 1.72, 0]}>
        <cylinderGeometry args={[0.58, 0.58, 0.32, 32]} />
        <meshStandardMaterial color="#facc15" metalness={0.65} roughness={0.22} />
      </mesh>

      {/* Main Fuel & Oxidizer Tank Body */}
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.58, 0.58, 2.75, 32]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive="#38bdf8"
          emissiveIntensity={tankGlow}
          metalness={0.45}
          roughness={0.3}
        />
      </mesh>

      {/* Decorative Accent Stripe */}
      <mesh position={[0, -0.35, 0]}>
        <cylinderGeometry args={[0.59, 0.59, 0.28, 32]} />
        <meshStandardMaterial color="#0f172a" metalness={0.7} roughness={0.25} />
      </mesh>

      {/* 4 Stabilizer Fins */}
      {[0, 1, 2, 3].map((i) => {
        const angle = (i * Math.PI) / 2;
        return (
          <group key={i} rotation={[0, angle, 0]}>
            <mesh position={[0.78, -0.95, 0]} rotation={[0, 0, -0.25]}>
              <boxGeometry args={[0.55, 1.05, 0.1]} />
              <meshStandardMaterial color="#dc2626" metalness={0.5} roughness={0.3} />
            </mesh>
          </group>
        );
      })}

      {/* Engine Bell Nozzle */}
      <mesh position={[0, -1.45, 0]}>
        <cylinderGeometry args={[0.32, 0.5, 0.6, 28]} />
        <meshStandardMaterial
          color="#475569"
          emissive="#f97316"
          emissiveIntensity={engineGlow}
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>

      {/* Animated Exhaust Flame */}
      <mesh position={[0, -1.85 - flameScale * 0.45, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.34, 1.15 * flameScale, 20]} />
        <meshBasicMaterial color={t >= 19 ? '#fde047' : '#f97316'} transparent opacity={0.92} />
      </mesh>
      <mesh position={[0, -1.8 - flameScale * 0.25, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.18, 0.72 * flameScale, 16]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.95} />
      </mesh>
    </group>
  );
};

export const Rocket3D: React.FC<RocketSceneProps> = ({ frame, fps, width, height }) => {
  const t = frame / fps;
  // Subtle camera focus shift per scene
  const camY = interpolate(
    t,
    [0, 4, 9, 14, 19, 25],
    [0.35, 1.0, 0.15, -0.8, 0.1, 1.8],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const camZ = interpolate(
    t,
    [0, 4, 9, 14, 19, 25],
    [10.2, 7.6, 8.6, 7.6, 10.6, 12.2],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  return (
    <ThreeCanvas
      width={width}
      height={height}
      camera={{ position: [0, camY, camZ], fov: 45 }}
      style={{ position: 'absolute', inset: 0 }}
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[5, 8, 6]} intensity={2.1} color="#fff7ed" />
      <pointLight position={[-5, 2, 4]} intensity={1.5} color="#38bdf8" />
      <pointLight position={[0, -3.2, 2]} intensity={t >= 14 ? 2.8 : 0.8} color="#f97316" />
      <Stars radius={40} depth={25} count={2000} factor={4.2} saturation={0.25} fade />
      <RocketModel frame={frame} fps={fps} />
    </ThreeCanvas>
  );
};
