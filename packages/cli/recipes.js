// Cómo se arma cada componente con sus piezas, escrito una sola vez.
// compose.js lo traduce a React, Vue o Astro; las expresiones son JavaScript válido en los tres.

// Lo comparten las recetas de blocks y sections.
/** Una pieza con sus atributos y lo que lleva dentro. */
export const el = (tag, attrs = {}, ...children) => ({ tag, attrs, children });
/** Uno por elemento de la lista; "key" lo distingue. */
export const each = (list, as, key, ...children) => ({ each: list, as, key, children });
export const when = (test, ...children) => ({ when: test, children });
export const text = (expression) => ({ text: expression });
export const slot = () => ({ slot: true });
/** Lo que va a un hueco con nombre de la pieza. */
export const into = (name, ...children) => ({ into: name, children });
/** Un hueco que el componente copiado ofrece igual a quien lo usa. */
export const forward = (name) => ({ forward: name });
/** Los atributos que salen tal cual de un elemento de la lista. */
export const from = (item, ...keys) => Object.fromEntries(keys.map((key) => [key, `${item}.${key}`]));

const list = (type) => `${type}[]`;
const link = 'type Link = { label: string; href?: string; current?: boolean; icon?: string; count?: string | number; tooltip?: string };';
const option = 'type Option = { value: string; label: string; text?: string; icon?: string };';
const menuItem = "type Item = { label?: string; href?: string; icon?: string; shortcut?: string; count?: string | number; tooltip?: string; disabled?: boolean; tone?: 'danger'; separator?: boolean; heading?: boolean };";

const navLinks = (items = 'items') => each(items, 'item', 'item.label', el('NavLink', from('item', 'href', 'current', 'icon', 'count', 'tooltip'), text('item.label')));
const iconLinks = each('items', 'item', 'item.label', el('IconLink', from('item', 'href', 'current', 'icon', 'count', 'tooltip'), text('item.label')));

/** Una barra de enlaces: su raíz y un NavLink por cada uno. */
const bar = (root) => ({ props: { items: list('Link') }, types: link, tree: el(root, {}, navLinks()) });

const choiceGroup = (root, type) => ({
  props: { options: list('Option'), value: 'string', name: 'string' },
  types: option,
  tree: el(root, {}, each('options', 'option', 'option.value', el('ChoiceItem', { type: `'${type}'`, name: "name ?? 'choice'", value: 'option.value', checked: 'option.value === value', icon: 'option.icon', label: 'option.label', text: 'option.text' }))),
});

const menuEntries = each('items', 'item', 'at',
  when('item.separator', el('DropdownMenuSeparator')),
  when('item.heading', el('DropdownMenuLabel', {}, text('item.label'))),
  when('!item.separator && !item.heading', el('DropdownMenuItem', { value: 'item.label', ...from('item', 'href', 'icon', 'shortcut', 'count', 'tooltip', 'disabled', 'tone') }, text('item.label'))));

export default {
  Accordion: {
    // Con el mismo "name" solo queda uno abierto; sin decirlo, el grupo es esta lista.
    props: { items: list('Item'), name: 'string' },
    types: 'type Item = { id: string; label: string; content?: string; icon?: string; count?: string | number };',
    tree: el('AccordionRoot', {}, each('items', 'item', 'item.id', el('AccordionItem', { name: 'name ?? items[0]?.id' }, el('AccordionTrigger', from('item', 'icon', 'count'), text('item.label')), el('AccordionContent', {}, text('item.content'))))),
  },
  Agenda: {
    props: { events: list('Event') },
    types: 'type Event = { time: string; title: string; place?: string; tone?: string };',
    tree: el('AgendaRoot', {}, each('events', 'event', 'event.time + event.title', el('AgendaItem', from('event', 'time', 'title', 'place', 'tone')))),
  },
  AvatarStack: {
    props: { names: list('string'), max: 'number' },
    tree: el('AvatarStackRoot', {},
      each('names.slice(0, max ?? 4)', 'name', 'name', el('Avatar', { name: 'name', 'data-tip': 'name' })),
      when('names.length > (max ?? 4)', el('span', { class: "'sl-avatar'" }, text('`+${names.length - (max ?? 4)}`')))),
  },
  BottomNav: { props: { items: list('Link') }, types: link, tree: el('BottomNavRoot', {}, iconLinks) },
  Breadcrumbs: bar('BreadcrumbsRoot'),
  Card: {
    props: { title: 'ReactNode', description: 'ReactNode', icon: 'string', footer: 'ReactNode' },
    slots: ['footer'],
    aliases: { CardBase: 'Card' },
    tree: el('CardBase', {},
      el('CardHeader', {}, el('CardTitle', { icon: 'icon' }, text('title')), when('description', el('CardDescription', {}, text('description')))),
      el('CardContent', {}, slot()),
      when('footer', el('CardFooter', {}, { named: 'footer' }))),
  },
  Changelog: {
    props: { releases: list('Release') },
    types: 'type Release = { version: string; date: string; changes: string[] };',
    tree: el('ChangelogRoot', {}, each('releases', 'release', 'release.version', el('ChangelogRelease', from('release', 'version', 'date'), each('release.changes', 'change', 'change', el('li', {}, text('change')))))),
  },
  CheckboxGroup: choiceGroup('CheckboxGroupRoot', 'checkbox'),
  ChoiceCards: choiceGroup('ChoiceCardsRoot', 'radio'),
  CodeTabs: {
    props: { tabs: list('Tab') },
    types: 'type Tab = { id: string; label: string; content?: string; icon?: string };',
    tree: el('CodeTabsRoot', {},
      el('TabsList', { label: "'Code'" }, each('tabs', 'tab', 'tab.id', el('TabsTrigger', { value: 'tab.id', selected: 'tab.id === tabs[0].id', icon: 'tab.icon' }, text('tab.label')))),
      each('tabs', 'tab', 'tab.id', el('CodeTabsContent', { value: 'tab.id', selected: 'tab.id === tabs[0].id' }, text('tab.content')))),
  },
  Combobox: {
    // La raíz es un campo sin JavaScript: los avisos se escuchan en la pieza que los da.
    events: 'ComboboxRoot',
    props: { id: 'string', label: 'string', options: list('Option'), name: 'string', placeholder: 'string' },
    types: option,
    tree: el('Field', { id: 'id', label: 'label' },
      el('ComboboxRoot', {},
        el('ComboboxInput', { id: 'id', class: "'sl-control'", name: 'name', placeholder: 'placeholder' }),
        el('ComboboxList', {}, each('options', 'option', 'option.value', el('ComboboxItem', from('option', 'value', 'icon'), text('option.label')))))),
  },
  CommandPalette: {
    props: { items: list('Item') },
    types: menuItem,
    tree: el('CommandRoot', {}, each('items', 'item', 'item.label', el('CommandItem', { value: 'item.label', ...from('item', 'href', 'icon', 'shortcut') }, text('item.label')))),
  },
  ContextMenu: {
    props: { items: list('Item') },
    types: menuItem,
    tree: el('ContextMenuRoot', {}, el('ContextMenuTrigger', {}, slot()), el('DropdownMenuContent', {}, menuEntries)),
  },
  DescriptionList: {
    props: { items: list('Item') },
    types: 'type Item = { label: string; value?: string };',
    tree: el('DescriptionListRoot', {}, each('items', 'item', 'item.label', el('DescriptionListItem', from('item', 'label'), text('item.value')))),
  },
  Dock: {
    props: { items: list('Link') },
    types: link,
    tree: el('DockRoot', {}, each('items', 'item', 'item.label', el('DockItem', from('item', 'href', 'label', 'icon', 'count')))),
  },
  EnvList: {
    props: { variables: list('Variable') },
    types: 'type Variable = { name: string; text?: string; example?: string };',
    tree: el('EnvListRoot', {}, each('variables', 'variable', 'variable.name', el('EnvListItem', from('variable', 'name', 'example'), text('variable.text')))),
  },
  FileList: {
    props: { files: list('File') },
    types: 'type File = { name: string; size?: string; href?: string };',
    tree: el('FileListRoot', {}, each('files', 'file', 'file.name', el('FileListItem', from('file', 'name', 'size', 'href')))),
  },
  Filmstrip: {
    props: { images: list('Image') },
    types: 'type Image = { src: string; alt: string };',
    tree: el('FilmstripRoot', {}, each('images', 'image', 'image.src', el('img', { src: 'image.src', alt: 'image.alt', loading: "'lazy'" }))),
  },
  Footer: {
    props: { items: list('Link'), brand: 'ReactNode' },
    types: link,
    slots: ['brand'],
    tree: el('FooterRoot', {}, forward('brand'), into('links', navLinks()), slot()),
  },
  Gallery: {
    props: { images: list('Image') },
    types: 'type Image = { src: string; alt: string };',
    tree: el('GalleryRoot', {}, each('images', 'image', 'image.src', el('GalleryItem', from('image', 'src', 'alt')))),
  },
  Glossary: {
    props: { terms: list('Term') },
    types: 'type Term = { term: string; meaning: string };',
    tree: el('GlossaryRoot', {}, each('terms', 'entry', 'entry.term', el('GlossaryTerm', {}, text('entry.term')), el('GlossaryMeaning', {}, text('entry.meaning')))),
  },
  ImageGrid: {
    props: { images: list('Image') },
    types: 'type Image = { src: string; alt: string; href?: string };',
    tree: el('ImageGridRoot', {}, each('images', 'image', 'image.src', el('ImageGridItem', from('image', 'src', 'alt', 'href')))),
  },
  KanbanBoard: {
    props: { columns: list('Column') },
    types: 'type Column = { title: string; tone?: string; cards: { title: string; text?: string }[] };',
    tree: el('KanbanBoardRoot', {}, each('columns', 'column', 'column.title', el('KanbanColumn', { ...from('column', 'title', 'tone'), count: 'column.cards.length' }, each('column.cards', 'card', 'card.title', el('KanbanCard', from('card', 'title', 'text')))))),
  },
  LanguageMenu: {
    props: { items: list('Link') },
    types: link,
    tree: el('LanguageMenuRoot', { current: 'items.find((item) => item.current)?.label' }, navLinks()),
  },
  Leaderboard: {
    props: { items: list('Person') },
    types: 'type Person = { name: string; value?: string };',
    tree: el('LeaderboardRoot', {}, each('items', 'item', 'item.name', el('LeaderboardItem', { rank: 'items.indexOf(item) + 1', ...from('item', 'name', 'value') }))),
  },
  MegaMenu: {
    props: { groups: list('Group') },
    types: `${link}\ntype Group = { title: string; items: Link[] };`,
    tree: el('MegaMenuRoot', {}, each('groups', 'group', 'group.title', el('MegaMenuGroup', { title: 'group.title' }, navLinks('group.items')))),
  },
  Navbar: {
    props: { items: list('Link'), brand: 'ReactNode', actions: 'ReactNode' },
    types: link,
    slots: ['brand', 'actions'],
    tree: el('NavbarRoot', {}, forward('brand'), navLinks(), forward('actions')),
  },
  NavPills: bar('NavPillsRoot'),
  NavRail: {
    props: { items: list('Link'), brand: 'ReactNode', actions: 'ReactNode' },
    types: link,
    slots: ['brand', 'actions'],
    tree: el('NavRailRoot', {}, forward('brand'), iconLinks, forward('actions')),
  },
  NotificationList: {
    props: { items: list('Item') },
    types: 'type Item = { title: string; text?: string; time?: string; unread?: boolean };',
    tree: el('NotificationListRoot', {}, each('items', 'item', 'item.title', el('NotificationItem', from('item', 'title', 'time', 'unread'), when('item.text', el('span', {}, text('item.text')))))),
  },
  OnlineList: {
    props: { people: list('Person') },
    types: "type Person = { name: string; src?: string; status?: 'online' | 'away' | 'offline' };",
    tree: el('OnlineListRoot', {}, each('people', 'person', 'person.name', el('OnlineListItem', { ...from('person', 'name', 'src', 'status'), statusLabel: "{ online: 'Online', away: 'Away', offline: 'Offline' }[person.status ?? 'online']" }))),
  },
  OrderSummary: {
    props: { lines: list('Line') },
    types: 'type Line = { label: string; value?: string };',
    tree: el('OrderSummaryRoot', {}, each('lines', 'line', 'line.label', el('OrderSummaryLine', from('line', 'label'), text('line.value')))),
  },
  OrderTracker: {
    props: { stages: list('Stage'), current: 'number' },
    types: 'type Stage = { label: string; time?: string };',
    tree: el('OrderTrackerRoot', {}, each('stages', 'stage', 'stage.label', el('OrderTrackerStage', { done: 'stages.indexOf(stage) <= current', current: 'stages.indexOf(stage) === current', time: 'stage.time' }, text('stage.label')))),
  },
  Pagination: {
    props: { pages: list('Page') },
    types: 'type Page = { label: string; href?: string; current?: boolean };',
    tree: el('PaginationRoot', {}, each('pages', 'page', 'page.label', el('PaginationItem', from('page', 'href', 'current'), text('page.label')))),
  },
  Playlist: {
    props: { tracks: list('Track') },
    types: 'type Track = { title: string; by?: string; length?: string; current?: boolean };',
    tree: el('PlaylistRoot', {}, each('tracks', 'track', 'track.title', el('PlaylistItem', from('track', 'title', 'by', 'length', 'current')))),
  },
  Poll: {
    props: { options: list('Option'), voted: 'string' },
    types: 'type Option = { id: string; label: string; percent?: number };',
    tree: el('PollRoot', {}, each('options', 'option', 'option.id', el('PollOption', { value: 'option.id', checked: 'option.id === voted', percent: 'option.percent' }, text('option.label')))),
  },
  Popover: {
    props: { label: 'ReactNode' },
    tree: el('PopoverRoot', {}, el('PopoverTrigger', {}, text('label')), el('PopoverContent', {}, slot())),
  },
  QuickActions: {
    props: { actions: list('Action') },
    types: 'type Action = { id: string; label: string; icon?: string; href?: string; count?: string | number };',
    tree: el('QuickActionsRoot', {}, each('actions', 'action', 'action.id', el('QuickAction', { value: 'action.id', ...from('action', 'href', 'icon', 'count') }, text('action.label')))),
  },
  RadioGroup: choiceGroup('RadioGroupRoot', 'radio'),
  ReactionBar: {
    props: { reactions: list('Item') },
    types: 'type Item = { id: string; emoji: string; label: string; count: number; mine?: boolean };',
    tree: el('ReactionBarRoot', {}, each('reactions', 'reaction', 'reaction.id', el('Reaction', { value: 'reaction.id', ...from('reaction', 'emoji', 'label', 'count', 'mine') }))),
  },
  Requirements: { props: { items: list('string') }, tree: el('RequirementsRoot', {}, each('items', 'item', 'item', el('RequirementsItem', {}, text('item')))) },
  Segmented: choiceGroup('SegmentedRoot', 'radio'),
  Select: {
    events: 'SelectRoot',
    props: { id: 'string', label: 'string', options: list('Option'), value: 'string', name: 'string', placeholder: 'string' },
    types: option,
    tree: el('Field', { id: 'id', label: 'label' },
      el('SelectRoot', {},
        el('SelectTrigger', { id: 'id', target: '`${id}-panel`', 'aria-labelledby': '`${id}-label ${id}-value`' }, el('SelectValue', { id: '`${id}-value`' }, text("options.find((option) => option.value === value)?.label ?? placeholder ?? 'Choose…'"))),
        el('SelectContent', { id: '`${id}-panel`', 'aria-labelledby': '`${id}-label`' }, each('options', 'option', 'option.value', el('SelectItem', { name: 'name ?? id', value: 'option.value', checked: 'option.value === value', icon: 'option.icon' }, text('option.label')))))),
  },
  ShareLinks: {
    props: { links: list('Item') },
    types: 'type Item = { label: string; href: string; icon?: string };',
    tree: el('ShareLinksRoot', {}, each('links', 'link', 'link.href', el('ShareLink', from('link', 'href', 'label', 'icon')))),
  },
  ShortcutList: {
    props: { shortcuts: list('Shortcut') },
    types: 'type Shortcut = { label: string; keys: string[] };',
    tree: el('ShortcutListRoot', {}, each('shortcuts', 'shortcut', 'shortcut.label', el('ShortcutItem', from('shortcut', 'label', 'keys')))),
  },
  SideNav: bar('SideNavRoot'),
  SocialButtons: {
    props: { providers: list('Provider') },
    types: 'type Provider = { id: string; label: string; icon?: string; href?: string };',
    tree: el('SocialButtonsRoot', {}, each('providers', 'provider', 'provider.id', el('SocialButton', { value: 'provider.id', ...from('provider', 'href', 'icon') }, text('`Continue with ${provider.label}`')))),
  },
  StepNav: {
    props: { items: list('Link') },
    types: link,
    tree: el('StepNavRoot', {}, each('items', 'item', 'item.label', el('StepNavItem', { ...from('item', 'href', 'current'), number: 'items.indexOf(item) + 1' }, text('item.label')))),
  },
  Steps: {
    props: { items: list('Item'), current: 'number' },
    types: 'type Item = { label: string };',
    tree: el('StepsRoot', {}, each('items', 'item', 'item.label', el('StepsItem', { state: "items.indexOf(item) < current ? 'done' : items.indexOf(item) === current ? 'current' : 'next'", number: 'items.indexOf(item) + 1' }, text('item.label')))),
  },
  SwitchGroup: {
    props: { items: list('Item') },
    types: 'type Item = { name: string; label: string; checked?: boolean };',
    tree: el('SwitchGroupRoot', {}, each('items', 'item', 'item.name', el('SwitchGroupItem', from('item', 'name', 'checked'), text('item.label')))),
  },
  Table: {
    props: { columns: list('string'), rows: 'string[][]', sortable: 'boolean' },
    tree: el('TableRoot', { sortable: 'sortable' },
      el('TableHeader', {}, each('columns', 'column', 'column', el('TableHead', { sortable: 'sortable' }, text('column')))),
      el('TableBody', {}, each('rows', 'row', 'row.join()', el('TableRow', {}, each('row', 'cell', 'at', el('TableCell', {}, text('cell'))))))),
  },
  TableOfContents: bar('TableOfContentsRoot'),
  TagNav: bar('TagNavRoot'),
  Timeline: {
    props: { items: list('Item') },
    types: 'type Item = { label: string; value?: string; text?: string };',
    tree: el('TimelineRoot', {}, each('items', 'item', 'item.label', el('TimelineItem', { time: 'item.value', title: 'item.label' }, when('item.text', el('p', {}, text('item.text')))))),
  },
  ToggleGroup: {
    props: { options: list('Option'), value: 'string' },
    types: option,
    tree: el('ToggleGroupRoot', {}, each('options', 'option', 'option.value', el('ToggleGroupItem', { ...from('option', 'value', 'icon'), pressed: 'option.value === value' }, text('option.label')))),
  },
  Tree: {
    props: { nodes: list('Node') },
    types: 'type Node = { label: string; children?: string[] };',
    tree: el('TreeRoot', {}, each('nodes', 'node', 'node.label',
      when('node.children', el('TreeFolder', { label: 'node.label' }, each('node.children', 'child', 'child', el('TreeFile', {}, text('child'))))),
      when('!node.children', el('TreeFile', {}, text('node.label'))))),
  },
  UserList: {
    props: { items: list('Person') },
    types: 'type Person = { name: string; text?: string; value?: string };',
    tree: el('UserListRoot', {}, each('items', 'item', 'item.name', el('UserListItem', from('item', 'name', 'text', 'value')))),
  },
};
