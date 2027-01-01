/** Returns false if the browser does not allow copying (no HTTPS, no permission). */
export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
