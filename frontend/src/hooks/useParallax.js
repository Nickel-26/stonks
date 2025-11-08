import { useRef } from 'react';

// Lightweight parallax / tilt hook
// Usage: const { ref, onMouseMove, onMouseLeave } = useParallax({strength: 8, depth: 12});
export default function useParallax({ strength = 6, depth = 10 } = {}) {
  const ref = useRef(null);

  const onMouseMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 .. 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    const rotateY = (x * strength).toFixed(2);
    const rotateX = (-y * strength).toFixed(2);

    el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(0)`;

    // support child elements with data-parallax attribute for layered depth
    const layers = el.querySelectorAll('[data-parallax]');
    layers.forEach((layer) => {
      const factor = Number(layer.getAttribute('data-parallax')) || 1;
      const tx = (x * depth * factor).toFixed(2);
      const ty = (y * depth * factor).toFixed(2);
      layer.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    });
  };

  const onMouseLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = '';
    const layers = el.querySelectorAll('[data-parallax]');
    layers.forEach((layer) => {
      layer.style.transform = '';
    });
  };

  return { ref, onMouseMove, onMouseLeave };
}
