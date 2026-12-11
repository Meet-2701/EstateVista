import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

const dotVariants = {
  initial: { scale: 0.8, opacity: 0.4 },
  animate: { scale: 1.2, opacity: 1 },
};

export function LoadingScreen({ isLoading = true }) {
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className={cn(
            'fixed inset-0 z-[9999] flex flex-col items-center justify-center',
            'bg-white dark:bg-slate-950'
          )}
        >
          {/* Ambient background glow */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-blue-500/5 dark:bg-blue-500/10 blur-3xl" />
            <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] rounded-full bg-amber-500/5 dark:bg-amber-500/5 blur-3xl" />
          </div>

          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative"
          >
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
              <span className="bg-gradient-to-r from-blue-700 via-blue-500 to-amber-500 dark:from-blue-400 dark:via-blue-300 dark:to-amber-400 bg-clip-text text-transparent">
                EstateVista
              </span>
            </h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400 tracking-wide"
            >
              Finding your dream home
            </motion.p>
          </motion.div>

          {/* Pulsing dots */}
          <div className="mt-10 flex items-center gap-2">
            {[0, 1, 2].map((index) => (
              <motion.div
                key={index}
                variants={dotVariants}
                initial="initial"
                animate="animate"
                transition={{
                  duration: 0.6,
                  repeat: Infinity,
                  repeatType: 'reverse',
                  delay: index * 0.15,
                  ease: 'easeInOut',
                }}
                className="h-2.5 w-2.5 rounded-full bg-gradient-to-r from-blue-600 to-blue-400 dark:from-blue-400 dark:to-blue-300"
              />
            ))}
          </div>

          {/* Subtle bottom line animation */}
          <motion.div
            className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-blue-600 via-amber-500 to-blue-600"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 2, ease: 'easeInOut', repeat: Infinity }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default LoadingScreen;
