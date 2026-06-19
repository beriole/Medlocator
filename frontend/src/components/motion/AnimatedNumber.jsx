import { useEffect } from 'react';
import { useMotionValue, useTransform, animate, useReducedMotion, motion } from 'framer-motion';

// Compteur qui s'anime de 0 jusqu'à `value`.
export default function AnimatedNumber({ value, duration = 1.1, className }) {
  const reduce = useReducedMotion();
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => Math.round(v).toLocaleString('fr-FR'));

  useEffect(() => {
    if (reduce) {
      count.set(value);
      return;
    }
    const controls = animate(count, value, { duration, ease: [0.22, 1, 0.36, 1] });
    return controls.stop;
  }, [value, duration, reduce, count]);

  return <motion.span className={className}>{rounded}</motion.span>;
}
