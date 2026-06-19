import { motion, useReducedMotion } from 'framer-motion';

// Apparition douce (au montage). direction: 'up' | 'down' | 'left' | 'right'
export function Reveal({ children, delay = 0, y = 16, className, as = 'div' }) {
  const reduce = useReducedMotion();
  const M = motion[as] || motion.div;
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </M>
  );
}

// Conteneur qui décale l'entrée de ses enfants (stagger).
export function Stagger({ children, className, delayChildren = 0.05, stagger = 0.08 }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-40px' }}
      variants={{ show: { transition: { delayChildren, staggerChildren: stagger } } }}
    >
      {children}
    </motion.div>
  );
}

export const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

// Carte qui se soulève au survol (spring).
export function HoverCard({ children, className, ...props }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      variants={itemVariants}
      whileHover={reduce ? undefined : { y: -6, transition: { type: 'spring', stiffness: 300, damping: 20 } }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

// Transition d'entrée de page.
export function PageTransition({ children }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
