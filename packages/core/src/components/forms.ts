import { define } from '../component.js';
import { calendar } from './calendar.js';
import { icon } from '../icons.js';
import { h, slot, type Child, type Element } from '../node.js';

export interface Option {
  value: string;
  label: string;
  text?: string;
  icon?: string;
}

export interface Labelled {
  label: string;
  hint: string;
  error: string;
}

const labelled: Labelled = { label: '', hint: '', error: '' };
const options = [] as Option[];
const sample: Option[] = [{ value: 'a', label: 'Alpha' }, { value: 'b', label: 'Beta' }];

/** Etiqueta, ayuda y error alrededor de cualquier control. */
function field(p: Labelled, id: string, control: (attrs: Record<string, unknown>) => Child): Element {
  const note = p.error || p.hint;
  const attrs = { id, class: 'sl-control', 'aria-describedby': note ? `${id}-note` : undefined, 'aria-invalid': p.error ? 'true' : undefined, $rest: true };
  return h(
    'div',
    { 'data-field': '', 'data-invalid': p.error ? 'true' : undefined },
    p.label && h('label', { class: 'sl-label', for: id, id: `${id}-label` }, p.label),
    control(attrs),
    note && h('p', { id: `${id}-note`, class: p.error ? 'sl-error' : 'sl-hint' }, note),
  );
}

const example = { props: { id: 'f', label: 'Name', hint: 'As shown to others.' } };
const input = (name: string, type: string, extra: Record<string, unknown> = {}) =>
  define(name, labelled, (p, id) => field(p, id, (attrs) => h('input', { type, ...extra, ...attrs })), example);

export const Field = define('Field', labelled, (p, id) => field(p, id, (attrs) => slot('default', h('input', attrs))), example);
export const Input = input('Input', 'text');
export const EmailInput = input('EmailInput', 'email', { autocomplete: 'email', inputmode: 'email' });
export const UrlInput = input('UrlInput', 'url', { placeholder: 'https://' });
export const PhoneInput = input('PhoneInput', 'tel', { autocomplete: 'tel' });

/** Botón que abre un panel flotante. */
const opener = (panel: string, label: string, name: string) => h('button', { type: 'button', popovertarget: panel, 'aria-label': label }, icon(name, 16));

/** Lista de una sola elección: radios propios, así envía el formulario sin JavaScript. */
function choiceList(panel: string, labelledBy: string, name: string, list: Option[], value: string, extra: Record<string, unknown> = {}) {
  return h(
    'div',
    { id: panel, popover: 'auto', class: 'sl-panel sl-options', role: 'radiogroup', 'aria-labelledby': labelledBy },
    list.map((o) => h('label', {}, h('input', { type: 'radio', name, value: o.value, checked: o.value === value || undefined, ...extra }), o.icon && icon(o.icon, 16), h('span', {}, o.label), icon('check', 14))),
  );
}

export const Select = define('Select', { ...labelled, options, value: '', name: '', placeholder: 'Choose…', required: false, disabled: false }, (p, id) =>
  field(p, id, () =>
    h(
      'div',
      { 'data-sl': 'popover pick' },
      h('button', { type: 'button', id, class: 'sl-control sl-trigger', popovertarget: `${id}-panel`, disabled: p.disabled || undefined, 'aria-labelledby': `${id}-label ${id}-value` }, h('span', { id: `${id}-value`, 'data-value': '' }, p.options.find((o) => o.value === p.value)?.label ?? p.placeholder), icon('chevronDown', 16)),
      choiceList(`${id}-panel`, `${id}-label`, p.name || id, p.options, p.value, { required: p.required || undefined }),
    )),
  { props: { ...example.props, options: sample, value: 'a' } });

const dateControl = (id: string, attrs: Record<string, unknown>, value: string, p: { openLabel: string; previousLabel: string; nextLabel: string; locale: string }) =>
  h(
    'div',
    { class: 'sl-affix', 'data-sl': 'popover date' },
    h('input', { type: 'text', inputmode: 'numeric', placeholder: 'yyyy-mm-dd', pattern: '\\d{4}-\\d{2}-\\d{2}', autocomplete: 'off', value: value || undefined, ...attrs }),
    opener(`${id}-calendar`, p.openLabel, 'calendar'),
    h('div', { id: `${id}-calendar`, popover: 'auto', class: 'sl-panel' }, h('div', { class: 'sl-calendar' }, calendar({ ...p, value }))),
  );

const times = (step: number) =>
  Array.from({ length: Math.floor(1440 / step) }, (_, i) => `${String(Math.floor((i * step) / 60)).padStart(2, '0')}:${String((i * step) % 60).padStart(2, '0')}`).map((t) => ({ value: t, label: t }));

const timeControl = (id: string, attrs: Record<string, unknown>, value: string, step: number, label: string) =>
  h(
    'div',
    { class: 'sl-affix', 'data-sl': 'popover pick' },
    h('input', { type: 'text', inputmode: 'numeric', placeholder: 'hh:mm', pattern: '([01]\\d|2[0-3]):[0-5]\\d', autocomplete: 'off', value: value || undefined, 'data-picked': '', ...attrs }),
    opener(`${id}-times`, label, 'clock'),
    choiceList(`${id}-times`, `${id}-label`, `${id}-slot`, times(step), value, { form: 'none' }),
  );

const dateLabels = { openLabel: 'Open calendar', previousLabel: 'Previous month', nextLabel: 'Next month', locale: '' };

export const DateInput = define('DateInput', { ...labelled, ...dateLabels, value: '' }, (p, id) =>
  field(p, id, (attrs) => dateControl(id, attrs, p.value, p)), { props: { ...example.props, value: '2027-01-15' } });
export const TimeInput = define('TimeInput', { ...labelled, value: '', step: 30, openLabel: 'Choose time' }, (p, id) =>
  field(p, id, (attrs) => timeControl(id, attrs, p.value, p.step, p.openLabel)), example);
export const DateTimeInput = define('DateTimeInput', { ...labelled, ...dateLabels, value: '', name: '', step: 30, timeLabel: 'Choose time' }, (p, id) => {
  const [date = '', time = ''] = p.value.split('T');
  return field(p, id, (attrs) =>
    h('div', { class: 'sl-datetime', 'data-sl': 'datetime' }, dateControl(id, attrs, date, p), timeControl(`${id}-time`, { 'aria-label': p.timeLabel }, time, p.step, p.timeLabel), h('input', { type: 'hidden', name: p.name || undefined, value: p.value })));
}, { props: { ...example.props, month: '2027-01', value: '2027-01-15T10:30' } });
export const FileInput = define('FileInput', { ...labelled, button: 'Choose file', empty: 'No file chosen' }, (p, id) =>
  field(p, id, (attrs) =>
    h('div', { class: 'sl-file', 'data-sl': 'file-name' }, h('input', { type: 'file', ...attrs, class: 'sl-file-native' }), h('label', { class: 'sl-button', 'data-variant': 'outline', for: id }, icon('upload', 16), p.button), h('span', { 'data-name': '' }, p.empty))),
  example);

export const Textarea = define('Textarea', { ...labelled, rows: 4 }, (p, id) => field(p, id, (attrs) => h('textarea', { rows: p.rows, ...attrs })), example);
export const CharCounter = define('CharCounter', { ...labelled, max: 280 }, (p, id) =>
  h('div', { 'data-sl': 'counter' }, field(p, id, (attrs) => h('textarea', { rows: 3, maxlength: p.max, ...attrs })), h('output', { class: 'sl-hint' }, `0 / ${p.max}`)), example);
export const PasswordInput = define('PasswordInput', { ...labelled, reveal: 'Show password' }, (p, id) =>
  field(p, id, (attrs) => h('div', { class: 'sl-affix', 'data-sl': 'password' }, h('input', { type: 'password', ...attrs }), h('button', { type: 'button', 'aria-label': p.reveal, 'aria-pressed': 'false' }, icon('eye')))), example);
export const SearchInput = define('SearchInput', { ...labelled, placeholder: 'Search' }, (p, id) =>
  field(p, id, (attrs) => h('div', { class: 'sl-affix', 'data-affix': 'start' }, icon('search', 16), h('input', { type: 'search', placeholder: p.placeholder, ...attrs }))), example);
export const InputGroup = define('InputGroup', { ...labelled, prefix: '', suffix: '' }, (p, id) =>
  field(p, id, (attrs) => h('div', { class: 'sl-group' }, p.prefix && h('span', {}, p.prefix), h('input', attrs), p.suffix && h('span', {}, p.suffix))),
  { props: { ...example.props, prefix: 'https://', suffix: '.com' } });
export const NumberStepper = define('NumberStepper', { ...labelled, value: 0, step: 1, min: '' as number | '', max: '' as number | '', unit: '', decreaseLabel: 'Decrease', increaseLabel: 'Increase' }, (p, id) =>
  field(p, id, (attrs) => {
    const nudge = (step: string, label: string, name: string) => h('button', { type: 'button', tabindex: '-1', 'data-step': step, 'aria-label': label }, icon(name, 14));
    const limit = (value: number | '') => (value === '' ? undefined : value);
    return h('div', { class: 'sl-group', 'data-sl': 'stepper', 'data-by': p.step }, nudge('-1', p.decreaseLabel, 'minus'), h('input', { type: 'text', inputmode: 'decimal', role: 'spinbutton', value: p.value, 'aria-valuenow': p.value, 'aria-valuemin': limit(p.min), 'aria-valuemax': limit(p.max), ...attrs }), p.unit && h('span', {}, p.unit), nudge('1', p.increaseLabel, 'plus'));
  }),
  example);
const swatches = ['#0c7c6a', '#3b6fd8', '#7c5cd6', '#d6456b', '#d98a0b', '#4d7c0f', '#0ea5c6', '#122623'];
export const ColorInput = define('ColorInput', { ...labelled, value: '#0c7c6a', colors: swatches, pickLabel: 'Pick color' }, (p, id) =>
  field(p, id, (attrs) =>
    h('div', { class: 'sl-group', 'data-sl': 'popover color' },
      h('button', { type: 'button', class: 'sl-swatch', popovertarget: `${id}-colors`, 'aria-label': p.pickLabel, style: { '--sl-swatch': p.value } }),
      h('input', { type: 'text', value: p.value, maxlength: 7, pattern: '#[0-9a-fA-F]{6}', ...attrs }),
      h('div', { id: `${id}-colors`, popover: 'auto', class: 'sl-panel sl-swatches', role: 'radiogroup', 'aria-label': p.pickLabel }, p.colors.map((c) => h('input', { type: 'radio', class: 'sl-swatch', name: `${id}-swatch`, value: c, form: 'none', 'aria-label': c, checked: c === p.value || undefined, style: { '--sl-swatch': c } }))))),
  example);
export const Slider = define('Slider', { ...labelled, value: 50, min: 0, max: 100 }, (p, id) =>
  field(p, id, (attrs) => h('div', { class: 'sl-group', 'data-sl': 'slider' }, h('input', { type: 'range', value: p.value, min: p.min, max: p.max, ...attrs }), h('output', {}, p.value))), example);
export const PinInput = define('PinInput', { label: 'Code', length: 6 }, (p) =>
  h('div', { role: 'group', 'aria-label': p.label, 'data-sl': 'pin' }, Array.from({ length: p.length }, (_, i) => h('input', { class: 'sl-control', inputmode: 'numeric', maxlength: 1, 'aria-label': `${p.label} ${i + 1}` }))));
export const TagsInput = define('TagsInput', { ...labelled, tags: [] as string[], placeholder: 'Add and press Enter', removeLabel: 'Remove' }, (p, id) =>
  field(p, id, (attrs) =>
    h('div', { class: 'sl-tags', 'data-sl': 'tags', 'data-remove': p.removeLabel }, p.tags.map((t) => h('span', { class: 'sl-tag' }, t, h('button', { type: 'button', 'aria-label': `${p.removeLabel} ${t}` }, icon('x', 12)))), h('input', { placeholder: p.placeholder, ...attrs, class: undefined }))),
  { props: { ...example.props, tags: ['one', 'two'] } });
export const Combobox = define('Combobox', { ...labelled, options, placeholder: 'Type to filter' }, (p, id) =>
  field(p, id, (attrs) =>
    h('div', { class: 'sl-combo', 'data-sl': 'combobox' }, h('input', { role: 'combobox', 'aria-expanded': 'false', 'aria-controls': `${id}-list`, autocomplete: 'off', placeholder: p.placeholder, ...attrs }), h('ul', { id: `${id}-list`, role: 'listbox', hidden: true }, p.options.map((o) => h('li', { role: 'option', 'data-value': o.value, tabindex: '-1' }, o.label))))),
  { props: { ...example.props, options: sample } });

const toggle = (name: string, type: 'checkbox' | 'radio', role?: string) =>
  define(name, { label: '', checked: false }, (p) => h('label', {}, h('input', { type, role, checked: p.checked || undefined, $rest: true }), h('span', {}, p.label, slot())), { props: { label: 'Public' } });

export const Checkbox = toggle('Checkbox', 'checkbox');
export const Radio = toggle('Radio', 'radio');
export const Switch = toggle('Switch', 'checkbox', 'switch');

const choices = (name: string, type: 'checkbox' | 'radio') =>
  define(name, { legend: '', name: 'choice', options, value: '', iconOnly: false }, (p) =>
    h('fieldset', { $rest: true }, p.legend && h('legend', {}, p.legend), p.options.map((o) => {
      const bare = p.iconOnly && Boolean(o.icon);
      return h('label', { 'data-tip': bare ? o.label : undefined }, h('input', { type, name: p.name, value: o.value, checked: o.value === p.value || undefined, 'aria-label': bare ? o.label : undefined }), o.icon && icon(o.icon, 18), !bare && h('span', {}, o.label, o.text && h('small', {}, o.text)));
    })),
    { props: { legend: 'Pick', options: sample, value: 'a' } });

export const RadioGroup = choices('RadioGroup', 'radio');
export const CheckboxGroup = choices('CheckboxGroup', 'checkbox');
export const ChoiceCards = choices('ChoiceCards', 'radio');
export const Segmented = choices('Segmented', 'radio');

export const Rating = define('Rating', { label: 'Rating', name: 'rating', value: 0, max: 5 }, (p) =>
  h('fieldset', {}, h('legend', {}, p.label), Array.from({ length: p.max }, (_, i) => p.max - i).map((n) => h('label', {}, h('input', { type: 'radio', name: p.name, value: n, checked: n === p.value || undefined, 'aria-label': `${n}` }), icon('star', 22)))),
  { props: { value: 3 } });
export const FileDrop = define('FileDrop', { label: 'Drop files here or browse', multiple: true }, (p) =>
  h('label', { 'data-sl': 'file-drop' }, icon('upload', 28), h('span', {}, p.label), h('input', { type: 'file', multiple: p.multiple || undefined, $rest: true })));
export const Label = define('Label', { for: '' }, (p) => h('label', { for: p.for || undefined }, slot()), { children: 'Label' });
export const Hint = define('Hint', {}, () => h('p', {}, slot()), { children: 'Helpful text' });
export const ErrorMessage = define('ErrorMessage', {}, () => h('p', { role: 'alert' }, slot()), { children: 'Something is wrong' });
export const Fieldset = define('Fieldset', { legend: '' }, (p) => h('fieldset', {}, p.legend && h('legend', {}, p.legend), slot()), { props: { legend: 'Profile' }, children: 'Fields' });
export const Form = define('Form', {}, () => h('form', { 'data-sl': 'form' }, slot()), { children: 'Fields' });

export const PreferencesPanel = define('PreferencesPanel', { themeLabel: 'Theme', system: 'System', light: 'Light', dark: 'Dark', contrastLabel: 'High contrast', motionLabel: 'Reduce motion', soundLabel: 'Sounds', volumeLabel: 'Volume', low: 'Low', medium: 'Medium', high: 'High' }, (p, id) => {
  const mode = (value: string, label: string, name: string) => h('label', { 'data-tip': label }, h('input', { type: 'radio', name: `${id}-theme`, value, 'data-pref': 'theme', 'aria-label': label, checked: value === 'system' || undefined }), icon(name, 18));
  const flag = (label: string, pref: string, on: string, off: string, name: string, checked = false) => h('label', { class: 'sl-switch' }, icon(name, 16), h('span', {}, label), h('input', { type: 'checkbox', role: 'switch', value: on, 'data-pref': pref, 'data-off': off, checked: checked || undefined }));
  const level = (value: string, label: string) => h('label', {}, h('input', { type: 'radio', name: `${id}-volume`, value, 'data-pref': 'volume', checked: value === 'low' || undefined }), h('span', {}, label));
  return h('div', { 'data-sl': 'preferences' },
    h('fieldset', { class: 'sl-segmented' }, h('legend', {}, p.themeLabel), mode('system', p.system, 'monitor'), mode('light', p.light, 'sun'), mode('dark', p.dark, 'moon')),
    flag(p.contrastLabel, 'contrast', 'more', 'system', 'eye'),
    flag(p.motionLabel, 'motion', 'minimal', 'system', 'bolt'),
    flag(p.soundLabel, 'sound', 'on', 'off', 'volume', true),
    h('fieldset', { class: 'sl-segmented' }, h('legend', {}, p.volumeLabel), level('low', p.low), level('medium', p.medium), level('high', p.high)));
}, { props: { id: 'prefs' } });
