// Lo que avisa cada comportamiento. Las pruebas lo comparan con el código de core.
import { html } from '@sillarui/core';

export const behaviorEvents = {
  back: [],
  confirm: [['sl-confirm', 'Pressed the second time.']],
  share: [['sl-share', 'true when it was shared or copied.']],
  fullscreen: [['sl-change', 'true in full screen.']],
  choose: [['sl-change', 'Value of the option chosen.']],
  dialog: [
    ['sl-open', 'It opened, however that happened.'],
    ['sl-close', 'It closed; the detail is the value of the button used.'],
    ['sl-nudge', 'A click outside a confirmation that does not close.'],
  ],
  movable: [
    ['sl-grab', 'A drag started.'],
    ['sl-release', 'The drag ended.'],
    ['sl-move', 'New place and size: { x, y, width, height }.'],
    ['sl-maximize', 'It filled the screen.'],
    ['sl-restore', 'It went back to its size.'],
  ],
  command: [['sl-select', 'Id of the command chosen.']],
  menu: [['sl-select', 'Id or text of the item chosen.']],
  dismiss: [['sl-close', 'Value of the button that closed it.']],
  copy: [['sl-copy', 'true when the text was copied.']],
  theme: [['sl-change', 'The new theme.']],
  toggle: [['sl-change', 'true when pressed.']],
  preferences: [['sl-change', 'The new preferences.']],
  pick: [['sl-change', 'Value selected.']],
  color: [['sl-change', 'The color chosen.']],
  form: [['sl-invalid', 'Names of the fields that are not valid.']],
  pin: [['sl-change', 'The code typed so far.']],
  tags: [['sl-change', 'The list of tags.']],
  combobox: [['sl-change', 'Value selected.']],
  'file-drop': [['sl-files', 'The files chosen or dropped.']],
  tabs: [['sl-change', 'Text of the tab selected.']],
  calendar: [['sl-change', 'The date selected.']],
  confetti: [['sl-celebrate', 'The confetti was thrown.']],
};

/** Los comportamientos que un componente monta, con su ejemplo y con todas sus opciones puestas. */
export function behaviorsOf(component) {
  const { props = {}, slots, children } = component.example;
  const all = Object.fromEntries(Object.entries(component.defaults).filter(([, value]) => value === false).map(([prop]) => [prop, true]));
  const content = { ...slots, ...(children && { default: children }) };
  const markup = [props, { ...all, ...props }].map((given) => html(component, given, content, 'x')).join('');
  return [...new Set([...markup.matchAll(/data-sl="([^"]+)"/g)].flatMap(([, names]) => names.split(' ')))];
}

export function eventsOf(component) {
  const rows = behaviorsOf(component).flatMap((name) => behaviorEvents[name] ?? []);
  return [...new Map(rows.map((row) => [row.join(), row])).values()];
}
