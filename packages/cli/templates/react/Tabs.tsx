// Tuyo: cámbialo como quieras. Las piezas de Sillar UI ponen el teclado, la accesibilidad y el sonido.
import type { ComponentProps, ReactNode } from 'react';
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from '@sillarui/react';

type Tab = { id: string; label: ReactNode; content?: ReactNode; icon?: string; count?: string | number; tooltip?: string; disabled?: boolean };
type TabsProps = ComponentProps<typeof TabsRoot> & { tabs: Tab[]; value?: string; label?: string };

export function Tabs({ tabs, value, label = 'Tabs', orientation, ...props }: TabsProps) {
  const current = value ?? tabs.find((tab) => !tab.disabled)?.id;
  return (
    <TabsRoot orientation={orientation} {...props}>
      <TabsList label={label} orientation={orientation}>
        {tabs.map(({ id, label, content, ...tab }) => (
          <TabsTrigger key={id} value={id} selected={id === current} {...tab}>
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.id} value={tab.id} selected={tab.id === current}>
          {tab.content}
        </TabsContent>
      ))}
    </TabsRoot>
  );
}
