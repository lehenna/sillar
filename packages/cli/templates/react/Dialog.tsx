// Tuyo: cámbialo como quieras. Las piezas de Sillar UI ponen el foco, el cierre y el sonido.
import type { ComponentProps, ReactNode } from 'react';
import { DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTool } from '@sillarui/react';

type DialogProps = Omit<ComponentProps<typeof DialogContent>, 'title'> & { title: ReactNode; description?: ReactNode; icon?: string; footer?: ReactNode };

export function Dialog({ title, description, icon, footer, children, ...props }: DialogProps) {
  const { movable, maximizable } = props;
  return (
    <DialogContent {...props}>
      <DialogHeader draggable={movable}>
        <DialogTitle icon={icon}>{title}</DialogTitle>
        <span className="sl-tools">
          {movable && <DialogTool kind="move" />}
          {maximizable && <DialogTool kind="maximize" />}
          <DialogClose />
        </span>
      </DialogHeader>
      {description && <DialogDescription>{description}</DialogDescription>}
      <DialogBody>{children}</DialogBody>
      {footer && <DialogFooter>{footer}</DialogFooter>}
    </DialogContent>
  );
}
