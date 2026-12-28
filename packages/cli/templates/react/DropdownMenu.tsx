// Tuyo: cámbialo como quieras. Las piezas de Sillar UI ponen el teclado, la posición y el sonido.
import type { ComponentProps, ReactNode } from 'react';
import { DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRoot, DropdownMenuSeparator, DropdownMenuTrigger } from '@sillarui/react';

type Item = { label?: string; href?: string; icon?: string; shortcut?: string; count?: string | number; tooltip?: string; disabled?: boolean; tone?: 'danger'; separator?: boolean; heading?: boolean };
type DropdownMenuProps = ComponentProps<typeof DropdownMenuRoot> & { label: ReactNode; items: Item[]; icon?: string; variant?: string; size?: 'sm' | 'md' | 'lg' };

export function DropdownMenu({ label, items, icon, variant, size, ...props }: DropdownMenuProps) {
  return (
    <DropdownMenuRoot {...props}>
      <DropdownMenuTrigger icon={icon} variant={variant} size={size}>
        {label}
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {items.map(({ label, separator, heading, ...item }, at) => {
          if (separator) return <DropdownMenuSeparator key={at} />;
          if (heading) return <DropdownMenuLabel key={at}>{label}</DropdownMenuLabel>;
          return (
            <DropdownMenuItem key={at} value={label} {...item}>
              {label}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenuRoot>
  );
}
