/*
 * Textos que traen los componentes, indexados por el original en inglés. Solo
 * se traducen los valores por omisión: lo que escribe la aplicación no se toca.
 */
const messages: Record<string, Record<string, string>> = {
  es: {
    Close: 'Cerrar', Increase: 'Aumentar', Decrease: 'Disminuir', 'Show password': 'Mostrar contraseña', Search: 'Buscar',
    'Open calendar': 'Abrir calendario', 'Choose time': 'Elegir hora', 'Pick color': 'Elegir color', 'Choose file': 'Elegir archivo',
    'No file chosen': 'Ningún archivo elegido', 'Choose…': 'Elegir…', 'Previous month': 'Mes anterior', 'Next month': 'Mes siguiente',
    Previous: 'Anterior', Next: 'Siguiente', Menu: 'Menú', Remove: 'Quitar', Copy: 'Copiar', 'Toggle theme': 'Cambiar tema',
    'Back to top': 'Volver arriba', Loading: 'Cargando', 'Drop files here or browse': 'Suelta archivos aquí o búscalos',
    'Add and press Enter': 'Escribe y pulsa Intro', 'Type to filter': 'Escribe para filtrar', 'Type a command': 'Escribe un comando',
    'Are you sure?': '¿Seguro?', Delete: 'Eliminar', Cancel: 'Cancelar', 'On this page': 'En esta página', 'Skip to content': 'Saltar al contenido',
    Theme: 'Tema', System: 'Sistema', Light: 'Claro', Dark: 'Oscuro', 'High contrast': 'Alto contraste', 'Reduce motion': 'Menos movimiento', Sounds: 'Sonidos', Volume: 'Volumen', Low: 'Bajo', Medium: 'Medio', High: 'Alto', Done: 'Listo', Move: 'Mover', Resize: 'Cambiar tamaño', Maximize: 'Maximizar',
    Progress: 'Progreso', Usage: 'Uso', Rating: 'Valoración', Code: 'Código', Compare: 'Comparar', Before: 'Antes', After: 'Después',
  },
};

let preferred: string | undefined;

/** Para aplicaciones de un solo idioma. Con varios, pasa "locale" a cada componente. */
export const setLocale = (locale: string | undefined) => void (preferred = locale);
export const addMessages = (locale: string, entries: Record<string, string>) => void (messages[locale] = { ...messages[locale], ...entries });
export const defaultLocale = () => preferred;
export const translate = (text: string, locale: string | undefined) => messages[locale?.split('-')[0] ?? '']?.[text] ?? text;
