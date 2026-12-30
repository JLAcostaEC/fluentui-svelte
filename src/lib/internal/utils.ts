import { flushSync } from 'svelte';

/** Converts pixels to rem using the current root font size, or 16px during SSR. An explicit base overrides detection. */
export const pxToRem = (px: number | string | (() => number | string), base?: number) => {
	if (typeof px === 'function') {
		px = px();
	}
	const rootSize =
		base ??
		(typeof window === 'undefined'
			? 16
			: parseFloat(window.getComputedStyle(window.document.documentElement).fontSize));
	const resolvedBase = Number.isFinite(rootSize) && rootSize > 0 ? rootSize : 16;
	return `${(typeof px === 'string' ? parseFloat(px) : px) / resolvedBase}rem`;
};

/** A number is a length in pixels, converted to rem; a string is any CSS length and is used as it is. */
export const toLength = (value: number | string) => (typeof value === 'number' ? pxToRem(value) : value);

/** Rounds a pixel value to the nearest physical pixel based on the device pixel ratio. */
export const roundByDPR = (value: number, element?: Element) => {
	const dpr = element?.ownerDocument.defaultView?.devicePixelRatio || window.devicePixelRatio || 1;
	return Math.round(value * dpr) / dpr;
};

/** Converts a kebab-case string to Title Case (e.g. `'my-label'` → `'My Label'`). */
export const capitalize = (str: string) => {
	return str
		.split('-')
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
		.join(' ');
};

export const getInitials = (name: string, max: number = 2) => {
	return name
		.split(' ')
		.map((n, i) => (i < max ? n[0] : ''))
		.join('');
};

type EventHandler<E extends Event> = (this: unknown, event: E) => void;

/** Wraps a handler so it fires at most once, then becomes a no-op. */
export function once<E extends Event>(fn: EventHandler<E> | null): EventHandler<E> {
	return function (this: unknown, event: E) {
		if (fn) {
			fn.call(this, event);
			fn = null;
		}
	};
}

/** Wraps a handler to call `preventDefault()` before invoking it. */
export function preventDefault<E extends Event = Event>(fn: EventHandler<E>): EventHandler<E> {
	return function (this: unknown, event: E) {
		event.preventDefault();
		fn.call(this, event);
	};
}

/** Rejection handler for a debounced call: ignores a cancelled call and rethrows any other error. */
export const ignoreCancelled = (error: unknown) => {
	if (error !== 'Cancelled') throw error;
};

/** Method syntax keeps `event` bivariant, so handlers typed with a narrower `currentTarget` are accepted. */
type BivariantHandler<E extends Event> = { bivarianceHack(event: E): unknown }['bivarianceHack'];

/**
 * Dispatches an event to a list of callbacks.
 * If any blocker in `blockers` is true, calls `preventDefault()` and skips the callbacks.
 */
export const invokeHandlers = <T extends Event>(
	e: T,
	blockers: boolean | (boolean | undefined)[] = [],
	callbacks: Array<BivariantHandler<NoInfer<T>> | false | null | undefined> = []
) => {
	if ((Array.isArray(blockers) ? blockers : [blockers]).some(Boolean)) return e.preventDefault();

	for (const cb of callbacks) {
		if (typeof cb === 'function') cb(e);
	}
};

/**
 * A custom control sets the value of its native field programmatically, which fires no event.
 * Once the field shows the new value, this fires the events when a user edit of the field would.
 * Call it from event handlers only: `flushSync` cannot run inside an effect.
 */
export function dispatchFieldEvents(
	field: EventTarget | null | undefined,
	types: ('input' | 'change')[] = ['input', 'change']
) {
	flushSync();
	for (const type of types) field?.dispatchEvent(new Event(type, { bubbles: true }));
}

/** The ids of the labels of a native field, so the visible control that stands in for it is named by them. */
export const labelIds = (field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null | undefined) =>
	Array.from(field?.labels ?? [], (label) => label.id)
		.filter(Boolean)
		.join(' ') || undefined;

/** Returns `true` if the object has no own enumerable keys (also handles `null`/`undefined`). */
export const isObjectEmpty = (obj: Record<string, unknown> | null | undefined): boolean =>
	Object.keys(obj || {}).length === 0;

/** Returns the value of a CSS custom property as milliseconds. */
export function getCSSDuration(property: string, element: Element = document.documentElement): number {
	const raw = window.getComputedStyle(element).getPropertyValue(property).trim();
	const value = parseFloat(raw);
	if (isNaN(value)) return 0;
	return raw.endsWith('ms') ? value : value * 1000;
}
