/*
 * Image, video and sound. Playback belongs to the application: the buttons
 * only say which was pressed with their "value".
 */
import { define, part, use } from '../component.js';
import { icon } from '../icons.js';
import { h, region, slot } from '../node.js';

export interface Track {
  title: string;
  by?: string;
  length?: string;
  current?: boolean;
  image?: string;
}
const tracks = [] as Track[];
const songs: Track[] = [{ title: 'Arches', by: 'Sillar', length: '3:12', current: true }, { title: 'Quarry', by: 'Sillar', length: '2:48' }];
const cover = (src: string, size = 24) => (src ? h('img', { src, alt: '', loading: 'lazy' }) : h('i', { class: 'sl-placeholder' }, icon('image', size)));
const button = (value: string, label: string, name: string, attrs: Record<string, unknown> = {}) => h('button', { type: 'button', value, 'aria-label': label, ...attrs }, icon(name, 18));

export const VideoEmbed = define('VideoEmbed', { src: '', title: 'Video', ratio: '16 / 9' }, (p) =>
  h('div', { style: { 'aspect-ratio': p.ratio } }, h('iframe', { src: p.src, 'aria-label': p.title, loading: 'lazy', allow: 'fullscreen; picture-in-picture' })),
  { props: { src: 'about:blank' } });

export const VideoCard = define('VideoCard', { title: '', href: '#', image: '', length: '', by: '' }, (p) =>
  h('article', {}, h('a', { href: p.href }, cover(p.image, 32), h('span', { 'aria-hidden': 'true' }, icon('play', 20)), p.length && h('time', {}, p.length)), h('h3', {}, p.title), p.by && h('p', {}, p.by)),
  { props: { title: 'Building with tokens', by: 'Sillar', length: '8:40' } });

export const TrackRow = define('TrackRow', { title: '', by: '', length: '', current: false, image: '', playLabel: 'Play' }, (p) =>
  h('div', { 'aria-current': p.current ? 'true' : undefined }, button(p.title, `${p.playLabel} ${p.title}`, 'play'), cover(p.image, 16), h('div', {}, h('b', {}, p.title), p.by && h('span', {}, p.by)), p.length && h('time', {}, p.length)),
  { props: { title: 'Arches', by: 'Sillar', length: '3:12' } });

export const PlaylistRoot = part('Playlist', 'PlaylistRoot', { label: 'Playlist' }, (p) => h('ol', { class: 'sl-playlist', 'aria-label': p.label }, slot()));
export const PlaylistItem = part('Playlist', 'PlaylistItem', { title: '', by: '', length: '', current: false, playLabel: 'Play' }, (p) =>
  h('li', { 'aria-current': p.current ? 'true' : undefined }, button(p.title, `${p.playLabel} ${p.title}`, 'play'), h('div', {}, h('b', {}, p.title), p.by && h('span', {}, p.by)), p.length && h('time', {}, p.length), slot()), { props: { title: 'Arches', by: 'Sillar', length: '3:12' }, children: '' });
export const Playlist = define('Playlist', { tracks, label: 'Playlist', playLabel: 'Play' }, (p) =>
  use(PlaylistRoot, { label: p.label }, p.tracks.map((t) => use(PlaylistItem, { title: t.title, by: t.by ?? '', length: t.length ?? '', current: t.current ?? false, playLabel: p.playLabel }))),
  { props: { tracks: songs } });

export const MediaControls = define('MediaControls', { playing: false, label: 'Player', previousLabel: 'Previous', nextLabel: 'Next', playLabel: 'Play', pauseLabel: 'Pause' }, (p) =>
  h('div', { role: 'group', 'aria-label': p.label }, button('previous', p.previousLabel, 'chevronLeft'), button(p.playing ? 'pause' : 'play', p.playing ? p.pauseLabel : p.playLabel, p.playing ? 'pause' : 'play', { 'data-main': '' }), button('next', p.nextLabel, 'chevronRight')));

export const NowPlaying = define('NowPlaying', { title: '', by: '', image: '', value: 0, elapsed: '', length: '', label: 'Now playing' }, (p) =>
  h('section', { 'aria-label': p.label }, cover(p.image, 28), h('div', {}, h('b', {}, p.title), p.by && h('span', {}, p.by), h('div', { class: 'sl-track-time' }, h('time', {}, p.elapsed), h('div', { role: 'progressbar', 'aria-label': p.title, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': p.value, style: { '--sl-value': p.value } }, h('i', {})), h('time', {}, p.length))), region('controls', 'div')),
  { props: { title: 'Arches', by: 'Sillar', value: 40, elapsed: '1:16', length: '3:12' } });

export const AlbumCard = define('AlbumCard', { title: '', by: '', href: '#', image: '' }, (p) =>
  h('a', { href: p.href }, cover(p.image, 32), h('b', {}, p.title), p.by && h('span', {}, p.by)),
  { props: { title: 'Quarry', by: 'Sillar' } });

export const EpisodeCard = define('EpisodeCard', { title: '', number: '', date: '', length: '', playLabel: 'Play' }, (p) =>
  h('article', {}, button(p.title, `${p.playLabel} ${p.title}`, 'play'), h('div', {}, h('small', {}, [p.number, p.date, p.length].filter(Boolean).join(' · ')), h('h3', {}, p.title), h('p', {}, slot()))),
  { props: { title: 'Designing once', number: '#12', date: '2027-01-12', length: '42 min' }, children: 'One component, three frameworks.' });

const shots = [] as { src: string; alt: string; href?: string }[];
export const ImageGridRoot = part('ImageGrid', 'ImageGridRoot', { min: '8rem' }, (p) => h('ul', { class: 'sl-image-grid', style: { '--sl-grid-min': p.min } }, slot()));
export const ImageGridItem = part('ImageGrid', 'ImageGridItem', { src: '', alt: '', href: '' }, (p) => h('li', {}, h('a', { href: p.href || p.src }, h('img', { src: p.src, alt: p.alt, loading: 'lazy' })), slot()), { props: { src: 'a.png', alt: 'First' }, children: '' });
export const ImageGrid = define('ImageGrid', { images: shots, min: '8rem' }, (p) => use(ImageGridRoot, { min: p.min }, p.images.map((i) => use(ImageGridItem, { src: i.src, alt: i.alt, href: i.href ?? '' }))),
  { props: { images: [{ src: 'a.png', alt: 'First' }, { src: 'b.png', alt: 'Second' }] } });
export const FilmstripRoot = part('Filmstrip', 'FilmstripRoot', { label: 'Pictures' }, (p) => h('div', { class: 'sl-filmstrip', role: 'group', 'aria-label': p.label, tabindex: '0' }, slot()));
export const Filmstrip = define('Filmstrip', { images: shots, label: 'Pictures' }, (p) => use(FilmstripRoot, { label: p.label }, p.images.map((i) => h('img', { src: i.src, alt: i.alt, loading: 'lazy' }))),
  { props: { images: [{ src: 'a.png', alt: 'First' }, { src: 'b.png', alt: 'Second' }] } });
