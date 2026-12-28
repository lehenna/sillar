import { define, kebab as kebabName, part, use, type Component } from '../component.js';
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

type Choice = { name: string; value: string; checked: boolean; icon: string };
const choice: Choice = { name: '', value: '', checked: false, icon: '' };

/* Las piezas de un selector: el botón, el panel y cada opción, que es un radio. */
export const SelectRoot = part('Select', 'SelectRoot', {}, () => h('div', { 'data-sl': 'popover pick' }, slot()));
export const SelectTrigger = part('Select', 'SelectTrigger', { target: '', disabled: false }, (p) =>
  h('button', { type: 'button', class: 'sl-control sl-trigger', popovertarget: p.target || undefined, disabled: p.disabled || undefined, $rest: true }, slot(), icon('chevronDown', 16)));
export const SelectValue = part('Select', 'SelectValue', {}, () => h('span', { 'data-value': '' }, slot()));
export const SelectContent = part('Select', 'SelectContent', {}, () => h('div', { popover: 'auto', class: 'sl-panel sl-options', role: 'radiogroup' }, slot()));
export const SelectItem = part('Select', 'SelectItem', { ...choice }, (p) =>
  h('label', {}, h('input', { type: 'radio', name: p.name || undefined, value: p.value, checked: p.checked || undefined, $rest: true }), p.icon && icon(p.icon, 16), h('span', {}, slot()), icon('check', 14)), { props: { name: 'demo', value: 'a' } });

/** Lista de una sola elección: radios propios, así envía el formulario sin JavaScript. */
const choiceList = (panel: string, labelledBy: string, name: string, list: Option[], value: string, extra: Record<string, unknown> = {}) =>
  use(SelectContent, { id: panel, 'aria-labelledby': labelledBy }, list.map((o) => use(SelectItem, { name, value: o.value, checked: o.value === value, icon: o.icon ?? '', ...extra }, o.label)));

export const Select = define('Select', { ...labelled, options, value: '', name: '', placeholder: 'Choose…', required: false, disabled: false }, (p, id) =>
  field(p, id, () =>
    use(SelectRoot, {}, [
      use(SelectTrigger, { id, target: `${id}-panel`, disabled: p.disabled, 'aria-labelledby': `${id}-label ${id}-value` }, use(SelectValue, { id: `${id}-value` }, p.options.find((o) => o.value === p.value)?.label ?? p.placeholder)),
      choiceList(`${id}-panel`, `${id}-label`, p.name || id, p.options, p.value, { required: p.required || undefined }),
    ])),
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
export const ComboboxRoot = part('Combobox', 'ComboboxRoot', {}, () => h('div', { class: 'sl-combo', 'data-sl': 'combobox' }, slot()));
export const ComboboxInput = part('Combobox', 'ComboboxInput', { placeholder: 'Type to filter' }, (p) => h('input', { role: 'combobox', 'aria-expanded': 'false', autocomplete: 'off', placeholder: p.placeholder, $rest: true }), { props: { 'aria-label': 'Search' }, children: '' });
export const ComboboxList = part('Combobox', 'ComboboxList', {}, () => h('ul', { role: 'listbox', hidden: true }, slot()));
export const ComboboxItem = part('Combobox', 'ComboboxItem', { value: '', icon: '' }, (p) => h('li', { role: 'option', 'data-value': p.value, tabindex: '-1' }, p.icon && icon(p.icon, 16), slot()), { props: { value: 'a' } });
export const Combobox = define('Combobox', { ...labelled, options, placeholder: 'Type to filter' }, (p, id) =>
  field(p, id, (attrs) => {
    const { $rest, ...control } = attrs;
    return use(ComboboxRoot, {}, [
      use(ComboboxInput, { 'aria-controls': `${id}-list`, placeholder: p.placeholder, ...control, $rest }),
      use(ComboboxList, { id: `${id}-list` }, p.options.map((o) => use(ComboboxItem, { value: o.value, icon: o.icon ?? '' }, o.label))),
    ]);
  }),
  { props: { ...example.props, options: sample } });

const toggle = (name: string, type: 'checkbox' | 'radio', role?: string) =>
  define(name, { label: '', checked: false }, (p) => h('label', {}, h('input', { type, role, checked: p.checked || undefined, $rest: true }), h('span', {}, p.label, slot())), { props: { label: 'Public' } });

export const Checkbox = toggle('Checkbox', 'checkbox');
export const Radio = toggle('Radio', 'radio');
export const Switch = toggle('Switch', 'checkbox', 'switch');

/* Los grupos de opciones: una raíz por aspecto y la misma opción para todos. */
const group = (name: string) => part(name, `${name}Root`, { legend: '' }, (p) => h('fieldset', { class: `sl-${kebabName(name)}`, $rest: true }, p.legend && h('legend', {}, p.legend), slot()), { props: { legend: 'Pick' } });
export const RadioGroupRoot = group('RadioGroup');
export const CheckboxGroupRoot = group('CheckboxGroup');
export const ChoiceCardsRoot = group('ChoiceCards');
export const SegmentedRoot = group('Segmented');
export const ChoiceItem = part('RadioGroup', 'ChoiceItem', { ...choice, type: 'radio' as 'radio' | 'checkbox', text: '', label: '', iconOnly: false, tooltip: '' }, (p) => {
  const bare = p.iconOnly && Boolean(p.icon);
  return h('label', { 'data-tip': p.tooltip || (bare ? p.label : undefined) }, h('input', { type: p.type, name: p.name, value: p.value, checked: p.checked || undefined, 'aria-label': bare ? p.label : undefined, $rest: true }), p.icon && icon(p.icon, 18), !bare && h('span', {}, p.label, slot(), p.text && h('small', {}, p.text)));
}, { props: { name: 'demo', value: 'a', label: 'Alpha' }, children: '', choices: { type: ['radio', 'checkbox'] } });

const choices = (name: string, type: 'checkbox' | 'radio', Root: ReturnType<typeof group>) =>
  define(name, { legend: '', name: 'choice', options, value: '', iconOnly: false }, (p) =>
    use(Root, { legend: p.legend, $rest: true }, p.options.map((o) => use(ChoiceItem, { type, name: p.name, value: o.value, checked: o.value === p.value, icon: o.icon ?? '', label: o.label, text: o.text ?? '', iconOnly: p.iconOnly }))),
    { props: { legend: 'Pick', options: sample, value: 'a' } });

export const RadioGroup = choices('RadioGroup', 'radio', RadioGroupRoot);
export const CheckboxGroup = choices('CheckboxGroup', 'checkbox', CheckboxGroupRoot);
export const ChoiceCards = choices('ChoiceCards', 'radio', ChoiceCardsRoot);
export const Segmented = choices('Segmented', 'radio', SegmentedRoot);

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
  const level = (value: string, label: string) => h('label', {}, h('input', { type: 'radio', name: `${id}-volume`, value, 'data-pref': 'volume', checked: value === 'medium' || undefined }), h('span', {}, label));
  return h('div', { 'data-sl': 'preferences' },
    h('fieldset', { class: 'sl-segmented' }, h('legend', {}, p.themeLabel), mode('system', p.system, 'monitor'), mode('light', p.light, 'sun'), mode('dark', p.dark, 'moon')),
    flag(p.contrastLabel, 'contrast', 'more', 'system', 'eye'),
    flag(p.motionLabel, 'motion', 'minimal', 'system', 'bolt'),
    flag(p.soundLabel, 'sound', 'on', 'off', 'volume', true),
    h('fieldset', { class: 'sl-segmented' }, h('legend', {}, p.volumeLabel), level('low', p.low), level('medium', p.medium), level('high', p.high)));
}, { props: { id: 'prefs' } });

/** Un campo con un texto fijo delante o detrás. */
const affixed = (name: string, mark: { prefix?: string; suffix?: string }, extra: Record<string, unknown>) =>
  define(name, { ...labelled, ...{ prefix: '', suffix: '' }, ...mark }, (p, id) =>
    field(p, id, (attrs) => h('div', { class: 'sl-group' }, p.prefix && h('span', { 'aria-hidden': 'true' }, p.prefix), h('input', { type: 'text', ...extra, ...attrs }), p.suffix && h('span', { 'aria-hidden': 'true' }, p.suffix))), example);

export const CurrencyInput = affixed('CurrencyInput', { prefix: '$' }, { inputmode: 'decimal' });
export const PercentInput = affixed('PercentInput', { suffix: '%' }, { inputmode: 'decimal' });
export const UsernameInput = affixed('UsernameInput', { prefix: '@' }, { autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false' });
export const DomainInput = affixed('DomainInput', { prefix: 'https://', suffix: '.com' }, { inputmode: 'url', autocapitalize: 'none', spellcheck: 'false' });

export const SwitchGroupRoot = part('SwitchGroup', 'SwitchGroupRoot', { legend: '' }, (p) => h('fieldset', { class: 'sl-switch-group', $rest: true }, p.legend && h('legend', {}, p.legend), slot()), { props: { legend: 'Notify me' } });
export const SwitchGroupItem = part('SwitchGroup', 'SwitchGroupItem', { name: '', checked: false }, (p) =>
  h('label', {}, h('span', {}, slot()), h('input', { type: 'checkbox', role: 'switch', name: p.name, checked: p.checked || undefined, $rest: true })), { props: { name: 'email' }, children: 'By email' });
export const SwitchGroup = define('SwitchGroup', { legend: '', items: [] as { name: string; label: string; checked?: boolean }[] }, (p) =>
  use(SwitchGroupRoot, { legend: p.legend, $rest: true }, p.items.map((i) => use(SwitchGroupItem, { name: i.name, checked: i.checked ?? false }, i.label))),
  { props: { legend: 'Notify me', items: [{ name: 'email', label: 'By email', checked: true }, { name: 'push', label: 'On this device' }] } });

export const SwatchPicker = define('SwatchPicker', { legend: 'Color', name: 'color', value: '', colors: swatches }, (p) =>
  h('fieldset', { $rest: true }, h('legend', {}, p.legend), p.colors.map((c) => h('input', { type: 'radio', name: p.name, value: c, 'aria-label': c, checked: c === p.value || undefined, style: { '--sl-swatch': c } }))),
  { props: { value: '#3b6fd8' } });

const symbols = ['star', 'heart', 'bolt', 'folder', 'user', 'globe', 'bell', 'chart'];
export const IconPicker = define('IconPicker', { legend: 'Icon', name: 'icon', value: '', icons: symbols }, (p) =>
  h('fieldset', { $rest: true }, h('legend', {}, p.legend), p.icons.map((i) => h('label', {}, h('input', { type: 'radio', name: p.name, value: i, 'aria-label': i, checked: i === p.value || undefined }), icon(i, 18)))),
  { props: { value: 'star' } });

/** Casillas o radios cortos, uno al lado de otro. */
const picks = (name: string, type: 'checkbox' | 'radio', legend: string, list: string[], value: string[]) =>
  define(name, { legend, name: name.toLowerCase(), values: [] as string[], items: list }, (p) =>
    h('fieldset', { $rest: true }, h('legend', {}, p.legend), p.items.map((item) => h('label', {}, h('input', { type, name: p.name, value: item, checked: p.values.includes(item) || undefined }), h('span', {}, item)))),
    { props: { values: value } });

export const WeekdayPicker = picks('WeekdayPicker', 'checkbox', 'Days', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], ['Mon', 'Wed']);
export const MonthPicker = picks('MonthPicker', 'radio', 'Month', ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], ['Mar']);
export const ScaleInput = picks('ScaleInput', 'radio', 'How likely are you to recommend us?', Array.from({ length: 11 }, (_, n) => String(n)), ['8']);

export const MinMaxInput = define('MinMaxInput', { legend: 'Range', name: 'range', min: '', max: '', minLabel: 'Minimum', maxLabel: 'Maximum' }, (p) =>
  h('fieldset', { $rest: true }, h('legend', {}, p.legend), h('input', { class: 'sl-control', inputmode: 'decimal', name: `${p.name}-min`, value: p.min, placeholder: p.minLabel, 'aria-label': p.minLabel }), h('span', { 'aria-hidden': 'true' }, '–'), h('input', { class: 'sl-control', inputmode: 'decimal', name: `${p.name}-max`, value: p.max, placeholder: p.maxLabel, 'aria-label': p.maxLabel })),
  { props: { min: '10', max: '90' } });

/** Dos campos de fecha u hora que forman un intervalo. */
const interval = <P extends object>(name: string, piece: Component<P>, legend: string, from: string, to: string) =>
  define(name, { legend, name: name.toLowerCase(), from: '', to: '', fromLabel: 'From', toLabel: 'To' }, (p, id) =>
    h('fieldset', { $rest: true }, h('legend', {}, p.legend), use(piece, { id: `${id}-from`, label: p.fromLabel, name: `${p.name}-from`, value: p.from } as unknown as Partial<P>), use(piece, { id: `${id}-to`, label: p.toLabel, name: `${p.name}-to`, value: p.to } as unknown as Partial<P>)),
    { props: { id: name.toLowerCase(), from, to } });

export const DateRange = interval('DateRange', DateInput, 'Dates', '2027-01-10', '2027-01-20');
export const TimeRange = interval('TimeRange', TimeInput, 'Hours', '09:00', '18:00');

export const PasswordStrength = define('PasswordStrength', { score: 0, label: 'Password strength', levels: ['Too short', 'Weak', 'Fair', 'Good', 'Strong'] }, (p) => {
  const score = Math.min(4, Math.max(0, Math.round(p.score)));
  return h('div', { 'data-score': score }, h('div', { role: 'meter', 'aria-label': p.label, 'aria-valuemin': 0, 'aria-valuemax': 4, 'aria-valuenow': score, 'aria-valuetext': p.levels[score] }, [1, 2, 3, 4].map((n) => h('i', { 'data-on': n <= score ? 'true' : undefined }))), h('small', {}, p.levels[score]));
}, { props: { score: 3 } });
export const NameFields = define('NameFields', { legend: 'Name', firstLabel: 'First name', lastLabel: 'Last name', first: '', last: '' }, (p, id) =>
  h('fieldset', { $rest: true }, h('legend', {}, p.legend), use(Input, { id: `${id}-first`, label: p.firstLabel, name: 'first-name', autocomplete: 'given-name', value: p.first }), use(Input, { id: `${id}-last`, label: p.lastLabel, name: 'last-name', autocomplete: 'family-name', value: p.last })),
  { props: { id: 'name' } });
export const AddressFields = define('AddressFields', { legend: 'Address', streetLabel: 'Street', cityLabel: 'City', postalLabel: 'Postal code', countryLabel: 'Country' }, (p, id) =>
  h('fieldset', { $rest: true }, h('legend', {}, p.legend), [['street', p.streetLabel, 'street-address'], ['city', p.cityLabel, 'address-level2'], ['postal', p.postalLabel, 'postal-code'], ['country', p.countryLabel, 'country-name']].map(([name, label, fill]) => use(Input, { id: `${id}-${name}`, label: label!, name: name!, autocomplete: fill! }))),
  { props: { id: 'address' } });
export const TermsCheck = define('TermsCheck', { name: 'terms', href: '#', before: 'I accept the', link: 'terms', required: true }, (p) =>
  h('label', {}, h('input', { type: 'checkbox', name: p.name, required: p.required || undefined, $rest: true }), h('span', {}, p.before, ' ', h('a', { href: p.href }, p.link))));
