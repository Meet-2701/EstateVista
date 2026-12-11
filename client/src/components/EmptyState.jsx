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
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 px-6 text-center rounded-2xl border border-dashed border-border bg-card/40',
        className
      )}
    >
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-secondary border border-border">
          <Icon className="h-6 w-6 text-muted-foreground" strokeWidth={1.5} />
        </div>
      )}

      <h3 className="font-serif text-xl font-normal text-foreground">{title}</h3>

      <p className="mt-1.5 max-w-sm text-xs sm:text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      {action && (
        <div className="mt-5">
          <Button
            onClick={action.onClick}
            variant={action.variant || 'outline'}
            className="gap-2 rounded-xl text-xs font-medium"
          >
            {action.icon && <action.icon className="h-4 w-4" />}
            {action.label}
          </Button>
        </div>
      )}
    </div>
  );
}

export default EmptyState;
