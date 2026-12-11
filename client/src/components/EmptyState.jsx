import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export function EmptyState({
  icon: Icon,
  title = 'Nothing here yet',
  description = 'There are no items to display at the moment.',
  action,
  className,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={cn(
        'flex flex-col items-center justify-center py-16 px-6 text-center',
        className
      )}
    >
      {/* Icon container */}
      {Icon && (
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className={cn(
            'mb-6 flex h-20 w-20 items-center justify-center rounded-2xl',
            'bg-gradient-to-br from-blue-50 to-indigo-50',
            'dark:from-blue-950/30 dark:to-indigo-950/30',
            'border border-blue-100 dark:border-blue-800/30',
            'shadow-lg shadow-blue-100/30 dark:shadow-blue-900/10'
          )}
        >
          <Icon className="h-9 w-9 text-blue-500 dark:text-blue-400" strokeWidth={1.5} />
        </motion.div>
      )}

      {/* Title */}
      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="text-xl font-semibold text-slate-900 dark:text-white"
      >
        {title}
      </motion.h3>

      {/* Description */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400"
      >
        {description}
      </motion.p>

      {/* Action button */}
      {action && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="mt-6"
        >
          <Button
            onClick={action.onClick}
            variant={action.variant || 'default'}
            className={cn(
              'gap-2',
              !action.variant &&
                'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 transition-shadow'
            )}
          >
            {action.icon && <action.icon className="h-4 w-4" />}
            {action.label}
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}

export default EmptyState;
