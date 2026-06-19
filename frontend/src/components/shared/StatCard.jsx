import { motion } from 'framer-motion';
import AnimatedNumber from '../motion/AnimatedNumber';
import { itemVariants } from '../motion/Motion';

// Carte de statistique : icône, valeur animée, libellé.
export default function StatCard({ Icon, value, label, suffix = '', tone = 'primary' }) {
  const tones = {
    primary: 'bg-primary-50 text-primary-600',
    dispo: 'bg-status-dispo/10 text-status-dispo',
    tendu: 'bg-status-tendu/10 text-status-tendu',
    accent: 'bg-accent/10 text-accent',
  };
  return (
    <motion.div variants={itemVariants} className="card flex items-center gap-4 p-5">
      <span className={`grid h-12 w-12 place-items-center rounded-2xl ${tones[tone]}`}>
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <div>
        <p className="text-2xl font-bold text-primary-800">
          {typeof value === 'number' ? <AnimatedNumber value={value} /> : value}
          {suffix}
        </p>
        <p className="text-sm text-primary-600">{label}</p>
      </div>
    </motion.div>
  );
}
