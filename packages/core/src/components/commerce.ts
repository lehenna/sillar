/*
 * Shop pieces. They only paint: prices, stock and rules come from the
 * application, which listens to the buttons by their "value".
 */
import { define, use, part } from '../component.js';
import { icon } from '../icons.js';
import { h, region, slot } from '../node.js';
import { Stars } from './data.js';
import { ChoiceCards, type Option } from './forms.js';

const options = [] as Option[];
const press = (value: string, attrs: Record<string, unknown>, ...children: Parameters<typeof h>[2][]) =>
  h('button', { type: 'button', value, ...attrs }, ...children);

export const PriceTag = define('PriceTag', { amount: '', original: '', note: '', originalLabel: 'Before' }, (p) =>
  h('span', {}, h('strong', {}, p.amount), p.original && h('s', { 'aria-label': `${p.originalLabel} ${p.original}` }, p.original), p.note && h('small', {}, p.note)),
  { props: { amount: '$9', original: '$12', note: '-25%' } });

const stockLevel = (stock: number, low: number) => {
  if (stock <= 0) return 'out';
  return stock <= low ? 'low' : 'in';
};

export const StockStatus = define('StockStatus', { stock: 0, low: 5, inLabel: 'In stock', lowLabel: 'Only a few left', outLabel: 'Out of stock' }, (p) => {
  const level = stockLevel(p.stock, p.low);
  return h('span', { 'data-level': level }, h('i', { 'aria-hidden': 'true' }), { out: p.outLabel, low: p.lowLabel, in: p.inLabel }[level]);
}, { props: { stock: 3 } });

export const ProductCard = define('ProductCard', { title: '', href: '#', image: '', price: '', original: '', rating: 0 }, (p) =>
  h('article', {}, p.image ? h('img', { src: p.image, alt: '', loading: 'lazy' }) : h('div', { class: 'sl-placeholder' }, icon('image', 32)),
    h('h3', {}, h('a', { href: p.href }, p.title)), p.rating > 0 && use(Stars, { value: p.rating }), use(PriceTag, { amount: p.price, original: p.original }), region('actions', 'div', { class: 'sl-actions' })),
  { props: { title: 'Notebook', price: '$9', original: '$12', rating: 4 } });

export const CouponInput = define('CouponInput', { label: 'Discount code', button: 'Apply', name: 'coupon', value: '', action: '' }, (p, id) =>
  h('form', { method: 'post', action: p.action || undefined, $rest: true }, h('label', { class: 'sl-label', for: id }, p.label), h('div', {}, h('input', { class: 'sl-control', id, name: p.name, value: p.value, autocomplete: 'off', required: true }), h('button', { type: 'submit', class: 'sl-button', 'data-variant': 'outline' }, p.button))),
  { props: { id: 'coupon' } });

const delivery: Option[] = [{ value: 'standard', label: 'Standard', text: '3 to 5 days', icon: 'globe' }, { value: 'express', label: 'Express', text: 'Tomorrow', icon: 'bolt' }];
const ways: Option[] = [{ value: 'card', label: 'Card', icon: 'lock' }, { value: 'transfer', label: 'Bank transfer', icon: 'home' }];
export const ShippingOptions = define('ShippingOptions', { legend: 'Delivery', name: 'shipping', value: '', options }, (p) =>
  h('div', {}, use(ChoiceCards, { legend: p.legend, name: p.name, value: p.value, options: p.options })), { props: { value: 'standard', options: delivery } });
export const PaymentMethods = define('PaymentMethods', { legend: 'Payment', name: 'payment', value: '', options }, (p) =>
  h('div', {}, use(ChoiceCards, { legend: p.legend, name: p.name, value: p.value, options: p.options })), { props: { value: 'card', options: ways } });

export const OrderTrackerRoot = part('OrderTracker', 'OrderTrackerRoot', { label: 'Order status' }, (p) => h('ol', { class: 'sl-order-tracker', 'aria-label': p.label }, slot()));
export const OrderTrackerStage = part('OrderTracker', 'OrderTrackerStage', { done: false, current: false, time: '' }, (p) =>
  h('li', { 'data-done': p.done ? 'true' : undefined, 'aria-current': p.current ? 'step' : undefined }, h('i', {}, p.done && icon('check', 12)), h('b', {}, slot()), p.time && h('time', {}, p.time)), { props: { done: true, time: '09:10' }, children: 'Paid' });
export const OrderTracker = define('OrderTracker', { stages: [] as { label: string; time?: string }[], current: 0, label: 'Order status' }, (p) =>
  use(OrderTrackerRoot, { label: p.label }, p.stages.map((s, n) => use(OrderTrackerStage, { done: n <= p.current, current: n === p.current, time: s.time ?? '' }, s.label))),
  { props: { current: 1, stages: [{ label: 'Paid', time: '09:10' }, { label: 'Packed', time: '11:00' }, { label: 'Sent' }, { label: 'Delivered' }] } });

export const Invoice = define('Invoice', { title: 'Invoice', number: '', date: '', items: [] as { name: string; quantity: number; price: string }[], total: '', itemLabel: 'Item', quantityLabel: 'Quantity', priceLabel: 'Price', totalLabel: 'Total' }, (p) =>
  h('article', {}, h('header', {}, h('h3', {}, p.title, p.number && ` ${p.number}`), p.date && h('time', {}, p.date)),
    h('table', {}, h('thead', {}, h('tr', {}, [p.itemLabel, p.quantityLabel, p.priceLabel].map((c) => h('th', { scope: 'col' }, c)))),
      h('tbody', {}, p.items.map((i) => h('tr', {}, h('td', {}, i.name), h('td', {}, i.quantity), h('td', {}, i.price)))),
      h('tfoot', {}, h('tr', {}, h('th', { scope: 'row', colspan: 2 }, p.totalLabel), h('td', {}, p.total)))), slot()),
  { props: { number: '#104', date: '2027-01-12', items: [{ name: 'Notebook', quantity: 2, price: '$18' }], total: '$18' } });

export const WishlistItem = define('WishlistItem', { title: '', price: '', image: '', removeLabel: 'Remove' }, (p) =>
  h('div', { 'data-sl': 'dismiss' }, p.image ? h('img', { src: p.image, alt: '' }) : icon('heart', 22), h('div', {}, h('b', {}, p.title), h('span', {}, p.price)), region('actions', 'div', { class: 'sl-actions' }), h('button', { type: 'button', 'data-dismiss': '', value: p.title, 'aria-label': p.removeLabel }, icon('x', 14))),
  { props: { title: 'Notebook', price: '$9' } });

export const RatingBreakdown = define('RatingBreakdown', { counts: [] as number[], label: 'Ratings' }, (p) => {
  // Counts go from one star to five.
  const all = p.counts.reduce((a, b) => a + b, 0) || 1;
  const average = p.counts.reduce((sum, n, at) => sum + n * (at + 1), 0) / all;
  return h('div', { role: 'group', 'aria-label': p.label }, h('p', {}, h('strong', {}, average.toFixed(1)), use(Stars, { value: average })),
    h('ul', {}, p.counts.map((n, at) => h('li', {}, h('span', {}, `${at + 1}★`), h('i', { style: { '--sl-value': Math.round((n / all) * 100) } }), h('b', {}, n))).reverse()));
}, { props: { counts: [1, 0, 3, 8, 20] } });

export const ReviewCard = define('ReviewCard', { author: '', date: '', rating: 5, title: '', helpfulLabel: 'Helpful' }, (p) =>
  h('article', {}, use(Stars, { value: p.rating }), p.title && h('h3', {}, p.title), h('p', {}, slot()), h('footer', {}, h('span', {}, [p.author, p.date].filter(Boolean).join(' · ')), press('helpful', {}, icon('heart', 14), p.helpfulLabel))),
  { props: { author: 'Grace', date: '2027-01-10', rating: 4, title: 'Does the job' }, children: 'Sturdy and simple.' });
