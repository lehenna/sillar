/** Devuelve false si el navegador no deja copiar (sin HTTPS, sin permiso). */
export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
