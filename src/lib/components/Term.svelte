<script lang="ts">
	import { mount, unmount } from 'svelte';
	import type { Glossary } from '$lib/types';
	import { findTerm } from '$lib/glossary';
	import { tooltip, type TooltipContent } from '$lib/tooltip';
	import CardText from './CardText.svelte';

	/**
	 * A gear special rule term, bold. With a glossary entry it is a button that shows the
	 * definition (icons included) on hover, Tab and tap.
	 */
	let { text, glossary }: { text: string; glossary?: Glossary } = $props();
	const term = $derived(glossary ? findTerm(glossary, text) : undefined);

	const definition =
		(text: string): TooltipContent =>
		(target) => {
			const view = mount(CardText, { target, props: { text, dark: true } });
			return () => unmount(view);
		};
</script>

{#if term}
	<button type="button" class="term" {@attach tooltip(definition(term.text))}>{text}</button>
{:else}
	<strong class="term-plain">{text}</strong>
{/if}

<style>
	/* Looks like the text around it, but bold and underlined.
	   Positioned above the stretched card link (z-index 1), so a click opens the definition. */
	.term {
		position: relative;
		z-index: 2;
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		font-weight: 600;
		color: inherit;
		cursor: help;
		text-decoration: underline dotted;
		text-underline-offset: 0.15em;
	}
	.term-plain {
		font-weight: 600;
	}
</style>
