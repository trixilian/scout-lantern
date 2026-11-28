import Tooltip from 'bootstrap/js/dist/tooltip';
import type { Attachment } from 'svelte/attachments';

/**
 * Draws the tooltip content into `target` and returns a function that removes it again,
 * e.g. by mounting a Svelte component there.
 */
export type TooltipContent = (target: HTMLElement) => () => void;

/**
 * Shows `title` in a Bootstrap tooltip on hover and on focus (Tab, or a tap on touch
 * screens). Use on a focusable element: `<button {@attach tooltip(text)}>`.
 * `title` is plain text, or a function that draws the content (for text with icons).
 *
 * The Bootstrap tooltip is only created the first time the element is hovered or focused,
 * so a page full of cards doesn't build hundreds of tooltips up front. From then on
 * Bootstrap's own hover and focus handling takes over.
 * The tooltip is removed when the element goes away or `title` changes.
 */
export function tooltip(title: string | TooltipContent): Attachment<HTMLElement> {
	return (element) => {
		let instance: Tooltip | undefined;
		let removeContent: (() => void) | undefined;

		const create = () => {
			stopWaiting();
			if (typeof title === 'string') {
				instance = new Tooltip(element, { title, trigger: 'hover focus' });
			} else {
				// Bootstrap puts an element title in as it is, so the html option doesn't open
				// the door to markup from the data: Svelte escapes the text it renders.
				const content = document.createElement('div');
				removeContent = title(content);
				instance = new Tooltip(element, { title: content, html: true, trigger: 'hover focus' });
			}
			// The hover or focus that triggered this already happened, so show it now.
			instance.show();
		};
		const stopWaiting = () => {
			element.removeEventListener('pointerenter', create);
			element.removeEventListener('focusin', create);
		};

		element.addEventListener('pointerenter', create);
		element.addEventListener('focusin', create);

		return () => {
			stopWaiting();
			instance?.dispose();
			removeContent?.();
		};
	};
}
