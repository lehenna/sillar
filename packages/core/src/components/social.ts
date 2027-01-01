/*
 * What people post and comment. The buttons report with their "value"; who
 * may do what and what is saved belongs to the application.
 */
import { define, use, part } from '../component.js';
import { icon } from '../icons.js';
import { h, region, slot, type Child } from '../node.js';
import { Avatar } from './data.js';

export interface Reply {
  author: string;
  text: string;
  time?: string;
}
const replies = [] as Reply[];
const talk: Reply[] = [{ author: 'Ada', text: 'This reads well.', time: '2 h' }, { author: 'Grace', text: 'Agreed, ship it.', time: '1 h' }];
const face = (name: string, src = '') => use(Avatar, { name, src, size: 'sm' });
const act = (value: string, name: string, ...content: Child[]) => h('button', { type: 'button', value }, icon(name, 14), content);
const byline = (author: string, time: string) => h('p', { class: 'sl-byline' }, h('b', {}, author), time && h('time', {}, time));

export const Comment = define('Comment', { author: '', time: '', src: '', replyLabel: 'Reply' }, (p) =>
  h('article', {}, face(p.author, p.src), h('div', {}, byline(p.author, p.time), h('div', {}, slot()), act('reply', 'mail', p.replyLabel))),
  { props: { author: 'Ada', time: '2 h' }, children: 'This reads well.' });
export const CommentThread = define('CommentThread', { comments: replies, label: 'Comments' }, (p) =>
  h('section', { 'aria-label': p.label }, p.comments.map((c) => use(Comment, { author: c.author, time: c.time ?? '' }, c.text)), slot()),
  { props: { comments: talk } });
export const Composer = define('Composer', { author: '', action: '', label: 'Write something', button: 'Publish', name: 'text' }, (p, id) =>
  h('form', { method: 'post', action: p.action || undefined, $rest: true }, p.author && face(p.author), h('div', {}, h('textarea', { class: 'sl-control', id, name: p.name, rows: 3, 'aria-label': p.label, placeholder: p.label, required: true }), h('div', { class: 'sl-actions' }, slot(), h('button', { type: 'submit', class: 'sl-button', 'data-variant': 'accent', 'data-size': 'sm' }, p.button)))),
  { props: { id: 'composer', author: 'Ada' } });
export const Post = define('Post', { author: '', time: '', src: '', likes: 0, comments: 0, liked: false, likeLabel: 'Like', commentLabel: 'Comment', shareLabel: 'Share' }, (p) =>
  h('article', {}, h('header', {}, face(p.author, p.src), byline(p.author, p.time)), h('div', {}, slot()), region('media', 'div', { class: 'sl-post-media' }),
    h('footer', {}, h('button', { type: 'button', value: 'like', 'aria-pressed': p.liked ? 'true' : 'false', 'aria-label': `${p.likeLabel} ${p.likes}` }, icon('heart', 14), p.likes), h('button', { type: 'button', value: 'comment', 'aria-label': `${p.commentLabel} ${p.comments}` }, icon('mail', 14), p.comments), act('share', 'link', p.shareLabel))),
  { props: { author: 'Ada', time: '2 h', likes: 12, comments: 3 }, children: 'Shipped the new charts today.' });
export const FollowCard = define('FollowCard', { name: '', handle: '', src: '', following: false, followLabel: 'Follow', followingLabel: 'Following' }, (p) =>
  h('div', {}, use(Avatar, { name: p.name, src: p.src }), h('div', {}, h('b', {}, p.name), p.handle && h('span', {}, p.handle)), h('button', { type: 'button', class: 'sl-button', 'data-variant': p.following ? 'outline' : 'accent', 'data-size': 'sm', value: p.handle || p.name }, p.following ? p.followingLabel : p.followLabel)),
  { props: { name: 'Grace', handle: '@grace' } });
export const Mention = define('Mention', { name: '', href: '#' }, (p) => h('a', { href: p.href }, `@${p.name}`), { props: { name: 'ada' } });
export const OnlineListRoot = part('OnlineList', 'OnlineListRoot', { label: 'Who is here' }, (p) => h('ul', { class: 'sl-online-list', 'aria-label': p.label }, slot()));
export const OnlineListItem = part('OnlineList', 'OnlineListItem', { name: '', src: '', status: 'online' as 'online' | 'away' | 'offline', statusLabel: 'Online' }, (p) =>
  h('li', { 'data-status': p.status }, face(p.name, p.src), h('span', {}, p.name), h('small', {}, p.statusLabel), slot()), { props: { name: 'Ada' }, children: '', choices: { status: ['online', 'away', 'offline'] } });
export const OnlineList = define('OnlineList', { people: [] as { name: string; status?: 'online' | 'away' | 'offline'; src?: string }[], label: 'Who is here', onlineLabel: 'Online', awayLabel: 'Away', offlineLabel: 'Offline' }, (p) => {
  const names = { online: p.onlineLabel, away: p.awayLabel, offline: p.offlineLabel };
  return use(OnlineListRoot, { label: p.label }, p.people.map((person) => use(OnlineListItem, { name: person.name, src: person.src ?? '', status: person.status ?? 'online', statusLabel: names[person.status ?? 'online'] })));
}, { props: { people: [{ name: 'Ada' }, { name: 'Grace', status: 'away' }, { name: 'Alan', status: 'offline' }] } });
export const PollRoot = part('Poll', 'PollRoot', { question: '' }, (p) => h('fieldset', { class: 'sl-poll', $rest: true }, h('legend', {}, p.question), slot()), { props: { question: 'Next component?' } });
export const PollOption = part('Poll', 'PollOption', { name: 'poll', value: '', checked: false, percent: '' as number | '' }, (p) =>
  h('label', { style: { '--sl-value': p.percent === '' ? 0 : p.percent } }, h('input', { type: 'radio', name: p.name, value: p.value, checked: p.checked || undefined }), h('span', {}, slot()), p.percent !== '' && h('b', {}, `${p.percent}%`)), { props: { value: 'charts' }, children: 'Charts' });
export const Poll = define('Poll', { question: '', options: [] as { id: string; label: string; votes: number }[], voted: '', name: 'poll', votesLabel: 'votes' }, (p) => {
  const all = p.options.reduce((n, o) => n + o.votes, 0);
  const share = (votes: number) => (all ? Math.round((votes / all) * 100) : 0);
  return use(PollRoot, { question: p.question, $rest: true }, [p.options.map((o) => use(PollOption, { name: p.name, value: o.id, checked: o.id === p.voted, percent: p.voted ? share(o.votes) : '' }, o.label)), h('small', {}, `${all} ${p.votesLabel}`)]);
}, { props: { question: 'Next component?', voted: 'charts', options: [{ id: 'charts', label: 'Charts', votes: 12 }, { id: 'maps', label: 'Maps', votes: 5 }] } });
export const ShareLinksRoot = part('ShareLinks', 'ShareLinksRoot', { label: 'Share' }, (p) => h('nav', { class: 'sl-share-links', 'aria-label': p.label }, slot()));
export const ShareLink = part('ShareLinks', 'ShareLink', { href: '', label: '', icon: 'external' }, (p) =>
  h('a', { href: p.href, 'aria-label': p.label, 'data-tip': p.label, rel: 'noreferrer', target: '_blank' }, icon(p.icon, 18), slot()), { props: { href: 'https://example.com', label: 'Website' }, children: '' });
export const ShareLinks = define('ShareLinks', { links: [] as { label: string; href: string; icon?: string }[], label: 'Share' }, (p) =>
  use(ShareLinksRoot, { label: p.label }, p.links.map((l) => use(ShareLink, { href: l.href, label: l.label, icon: l.icon ?? 'external' }))),
  { props: { links: [{ label: 'Website', href: 'https://example.com', icon: 'globe' }, { label: 'Email', href: 'mailto:a@example.com', icon: 'mail' }] } });
export const Achievement = define('Achievement', { title: '', text: '', icon: 'star', unlocked: false, lockedLabel: 'Locked' }, (p) =>
  h('div', { 'data-unlocked': p.unlocked ? 'true' : undefined }, h('i', {}, icon(p.unlocked ? p.icon : 'lock', 22)), h('div', {}, h('b', {}, p.title), p.text && h('span', {}, p.text), !p.unlocked && h('small', {}, p.lockedLabel))),
  { props: { title: 'First release', text: 'Publish a version.', unlocked: true } });
export const EventCard = define('EventCard', { title: '', day: '', month: '', place: '', href: '#' }, (p) =>
  h('article', {}, h('time', {}, h('b', {}, p.day), h('span', {}, p.month)), h('div', {}, h('h3', {}, h('a', { href: p.href }, p.title)), p.place && h('p', {}, p.place)), region('actions', 'div', { class: 'sl-actions' })),
  { props: { title: 'Community night', day: '14', month: 'Jan', place: 'Arequipa' } });
export const JobRow = define('JobRow', { title: '', place: '', kind: '', href: '#' }, (p) =>
  h('a', { href: p.href }, h('b', {}, p.title), h('span', {}, [p.place, p.kind].filter(Boolean).join(' · ')), icon('arrowRight', 16)),
  { props: { title: 'Frontend engineer', place: 'Remote', kind: 'Full time' } });
