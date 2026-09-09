"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { MUTED_COLORS } from "@/lib/node-styles";

interface WireTubeProps {
  start: [number, number, number];
  end: [number, number, number];
  isTrigger?: boolean;
  animated?: boolean;
  color?: string;
  channelName?: string;
  dataPayload?: any;
  isCrossLayer?: boolean;
}

export function WireTubeMesh({
  start,
  end,
  isTrigger = false,
  animated = false,
  color,
  channelName,
  dataPayload,
  isCrossLayer = false,
}: WireTubeProps) {
  const pulseRef = useRef<THREE.Mesh>(null);

  // Compute curved 3D bezier path between start and end
  const curve = useMemo(() => {
    const vStart = new THREE.Vector3(...start);
    const vEnd = new THREE.Vector3(...end);
    const dx = Math.abs(vEnd.x - vStart.x);

    if (isCrossLayer) {
      // Smooth vertical S-curve across 3D dimension planes
      const c1 = new THREE.Vector3(
        vStart.x + Math.max(0.6, dx * 0.4),
        vStart.y,
        vStart.z + (vEnd.z - vStart.z) * 0.2
      );
      const c2 = new THREE.Vector3(
        vEnd.x - Math.max(0.6, dx * 0.4),
        vEnd.y,
        vEnd.z - (vEnd.z - vStart.z) * 0.2
      );
      return new THREE.CubicBezierCurve3(vStart, c1, c2, vEnd);
    }

    // Intra-layer horizontal curve
    const c1 = new THREE.Vector3(vStart.x + Math.max(0.3, dx * 0.35), vStart.y, vStart.z);
    const c2 = new THREE.Vector3(vEnd.x - Math.max(0.3, dx * 0.35), vEnd.y, vEnd.z);
    return new THREE.CubicBezierCurve3(vStart, c1, c2, vEnd);
  }, [start, end, isCrossLayer]);

  // Slim, elegant radius (NOT chunky pipes!)
  const radius = isCrossLayer ? 0.016 : isTrigger ? 0.014 : 0.011;
  const tubeGeo = useMemo(() => {
    return new THREE.TubeGeometry(curve, 32, radius, 8, false);
  }, [curve, radius]);

  // Harmonious muted palette
  const defaultColor = isCrossLayer
    ? MUTED_COLORS.cyan
    : isTrigger
    ? MUTED_COLORS.amber
    : animated
    ? MUTED_COLORS.blue
    : "#475569";

  const wireColor = color || defaultColor;
  const midPoint = useMemo(() => curve.getPointAt(0.5), [curve]);

  // Animate flowing data pulse along wire
  useFrame(({ clock }) => {
    if (pulseRef.current) {
      const speed = isCrossLayer ? 0.6 : 0.9;
      const t = (clock.getElapsedTime() * speed) % 1;
      const point = curve.getPointAt(t);
      pulseRef.current.position.copy(point);
    }
  });

  const formattedPayload = useMemo(() => {
    if (dataPayload === undefined || dataPayload === null) return null;
    if (typeof dataPayload === "object") {
      try {
        return JSON.stringify(dataPayload);
      } catch {
        return "{...}";
      }
    }
    return String(dataPayload);
  }, [dataPayload]);

  return (
    <group>
      {/* Slim Elegant Wire Tube */}
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial
          color={wireColor}
          emissive={wireColor}
          emissiveIntensity={isCrossLayer ? 0.35 : animated || isTrigger ? 0.25 : 0.05}
          roughness={0.2}
          metalness={0.3}
          transparent
          opacity={isCrossLayer ? 0.85 : 0.65}
        />
      </mesh>

      {/* Flowing Data Pulse Particle */}
      <mesh ref={pulseRef}>
        <sphereGeometry args={[radius * 2.2, 12, 12]} />
        <meshStandardMaterial
          color={wireColor}
          emissive={wireColor}
          emissiveIntensity={0.8}
        />
      </mesh>

      {/* Floating Data Badge on Midpoint for Cross-Layer Beams and Active Wires */}
      {(channelName || formattedPayload) && (
        <Html
          position={[midPoint.x, midPoint.y + 0.1, midPoint.z]}
          center
          distanceFactor={14}
          className="pointer-events-none select-none z-10"
        >
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-zinc-950/90 border border-zinc-700/80 shadow-[0_4px_12px_rgba(0,0,0,0.5)] backdrop-blur-md text-[9px] font-mono text-zinc-200 whitespace-nowrap">
            {channelName && (
              <span className="text-cyan-400 font-semibold">{channelName}</span>
            )}
            {channelName && formattedPayload && (
              <span className="text-zinc-500">:</span>
            )}
            {formattedPayload && (
              <span className="text-purple-300 font-medium truncate max-w-[90px]">
                {formattedPayload}
              </span>
            )}
          </div>
        </Html>
      )}
    </group>
  );
}
