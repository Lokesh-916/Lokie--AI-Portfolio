/** Any part of a page can open a project or the chat without passing functions around */
export const openProject = (slug: string) => dispatchEvent(new CustomEvent('open-project', { detail: slug }));
export const openAsk = (question = '') => dispatchEvent(new CustomEvent('open-ask', { detail: question }));
export function listen(name: 'open-project' | 'open-ask', fn: (detail: string) => void) {
  const on = (e: Event) => fn((e as CustomEvent<string>).detail);
  addEventListener(name, on); return () => removeEventListener(name, on);
}
