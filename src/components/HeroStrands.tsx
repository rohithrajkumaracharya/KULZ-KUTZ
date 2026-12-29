import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface HeroStrandsProps {
  pointerYRef: React.MutableRefObject<number>;
  partStrengthRef: React.MutableRefObject<number>;
  scrollPartRef: React.MutableRefObject<number>;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export function HeroStrands({
  pointerYRef,
  partStrengthRef,
  scrollPartRef,
  containerRef,
}: HeroStrandsProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFallback, setWebglFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setWebglFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    let rafId = 0;
    let disposed = false;
    let isVisible = true;

    const isCompact = window.innerWidth < 768;
    const strandCount = isCompact ? 14 : 24;
    const segments = isCompact ? 20 : 32;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isCompact,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompact ? 1.5 : 1.75));
    } catch {
      setWebglFallback(true);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 12;

    const palette = [0xc2479b, 0xe9ddf2, 0xc9ccd6];
    const strands: Array<{
      line: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>;
      baseY: number;
      phase: number;
    }> = [];

    const xStep = isCompact ? 0.85 : 0.82;
    const yStep = isCompact ? 0.5 : 0.4;

    for (let i = 0; i < strandCount; i++) {
      const pts: THREE.Vector3[] = [];
      const baseY = (i - strandCount / 2) * yStep;
      for (let j = 0; j <= segments; j++) {
        pts.push(new THREE.Vector3((j - segments / 2) * xStep, baseY, 0));
      }
      const geometry = new THREE.BufferGeometry().setFromPoints(pts);
      const material = new THREE.LineBasicMaterial({
        color: palette[i % palette.length],
        transparent: true,
        opacity: i % 3 === 0 ? 0.72 : 0.44,
      });
      const line = new THREE.Line(geometry, material);
      scene.add(line);
      strands.push({ line, baseY, phase: i * 0.35 });
    }

    const resize = () => {
      if (!renderer || !canvas.parentElement) return;
      const w = canvas.parentElement.clientWidth || window.innerWidth;
      const h = canvas.parentElement.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
    };

    resize();
    window.addEventListener('resize', resize);

    let t = 0;
    let smoothScrollPart = 0;

    const animate = () => {
      if (disposed || !renderer || !isVisible) return;
      const scrollPart = scrollPartRef.current;
      smoothScrollPart += (scrollPart - smoothScrollPart) * 0.1;

      t += 0.014 + smoothScrollPart * 0.01;
      partStrengthRef.current *= 0.96;

      const pointerY = pointerYRef.current;
      const partStrength = partStrengthRef.current;

      camera.position.z = 12 - smoothScrollPart * 1.5;
      camera.rotation.z = smoothScrollPart * 0.05;

      for (let i = 0; i < strands.length; i++) {
        const s = strands[i];
        const pos = s.line.geometry.attributes.position as THREE.BufferAttribute;
        const centerSign = Math.sign(s.baseY || (i % 2 === 0 ? 1 : -1));
        const scrollOpen = centerSign * smoothScrollPart * (1.2 + Math.abs(s.baseY) * 0.6);

        for (let j = 0; j < pos.count; j++) {
          const x = pos.getX(j);
          const waveAmp = 0.32 + smoothScrollPart * 0.32;
          const wave = Math.sin(x * 0.36 + t + s.phase) * waveAmp;
          const dist = s.baseY - pointerY;
          const pointerPart =
            Math.sign(dist || 1) * Math.exp(-Math.abs(dist) * 0.5) * partStrength;
          const centerBell = Math.exp(-(x * x) / 38);
          pos.setY(j, s.baseY + wave + pointerPart + scrollOpen * (0.4 + 0.6 * centerBell));
        }
        pos.needsUpdate = true;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    // Pause WebGL completely when Hero scrolls out of view so downstream stages get 100% GPU
    const observer = new IntersectionObserver(
      (entries) => {
        const nowVisible = entries[0]?.isIntersecting ?? true;
        if (nowVisible === isVisible) return;
        isVisible = nowVisible;
        if (isVisible && !disposed) {
          rafId = requestAnimationFrame(animate);
        } else {
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(canvas);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(rafId);
      setWebglFallback(true);
    };
    const onContextRestored = () => {
      setWebglFallback(false);
      if (!disposed && isVisible) {
        rafId = requestAnimationFrame(animate);
      }
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      strands.forEach((s) => {
        s.line.geometry.dispose();
        s.line.material.dispose();
      });
      renderer?.dispose();
    };
  }, [pointerYRef, partStrengthRef, scrollPartRef]);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden gpu-layer will-change-transform"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_45%,rgba(194,71,155,0.18),transparent_62%)]" />
      {webglFallback ? (
        <svg
          className="absolute inset-0 w-full h-full opacity-45"
          viewBox="0 0 1200 800"
          preserveAspectRatio="none"
        >
          {Array.from({ length: 14 }).map((_, i) => {
            const y = 90 + i * 48;
            const stroke = i % 3 === 0 ? '#C2479B' : i % 3 === 1 ? '#E9DDF2' : '#C9CCD6';
            return (
              <path
                key={i}
                d={`M-40,${y} C260,${y - 45} 560,${y + 48} 880,${y - 32} S1140,${y + 30} 1240,${y}`}
                fill="none"
                stroke={stroke}
                strokeWidth="1.2"
                strokeOpacity="0.5"
              />
            );
          })}
        </svg>
      ) : (
        <canvas ref={canvasRef} className="w-full h-full block" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-[#24102F]/85 via-[#24102F]/45 to-[#24102F]/25" />
    </div>
  );
}
