<script lang="ts">
	import type { Glossary } from '$lib/types';
	import { parseMarkup } from '$lib/markup';
	import Term from './Term.svelte';
	import Activation from './icons/Activation.svelte';
	import Movement from './icons/Movement.svelte';
	import Reflex from './icons/Reflex.svelte';
	import CardIcon from './icons/CardIcon.svelte';
	import ArmorPoint from './icons/ArmorPoint.svelte';
	import AffinitySquare from './icons/AffinitySquare.svelte';
	import HitLocationIcon from './icons/HitLocationIcon.svelte';

	/**
	 * Card text with its markup drawn: icons, and special rule terms in bold (with their
	 * definition on hover when `glossary` is given). See parseMarkup for the markup.
	 * `dark`: on a dark background (a tooltip), so the black and white icons are inverted.
	 */
	let {
		text,
		glossary,
		dark = false
	}: { text: string; glossary?: Glossary; dark?: boolean } = $props();
	const parts = $derived(parseMarkup(text));

	// What a screen reader says for each icon
	const LABELS: Record<string, string> = {
		activation: 'activation',
		movement: 'movement',
		reflex: 'reflex',
		ai: 'AI card',
		'hit-location': 'hit location card',
		disorder: 'disorder card',
		pattern: 'pattern card',
		'monster-resource': 'monster resource',
		armor: 'armor point',
		blue: 'blue affinity',
		red: 'red affinity',
		green: 'green affinity',
		head: 'head'
	};
	// Icons with colors of their own, which inverting would change.
	const COLORED = new Set(['blue', 'red', 'green', 'head']);
</script>

{#each parts as part, i (i)}
	{#if part.type === 'text'}
		{part.text}
	{:else if part.type === 'term'}
		<Term text={part.text} {glossary} />
	{:else}
		<span
			class="icon"
			class:invert={dark && !COLORED.has(part.icon)}
			role="img"
			aria-label={LABELS[part.icon] ?? part.icon}
		>
			{#if part.icon === 'activation'}
				<Activation />
			{:else if part.icon === 'movement'}
				<Movement />
			{:else if part.icon === 'reflex'}
				<Reflex />
			{:else if part.icon === 'ai'}
				<CardIcon label="AI" />
			{:else if part.icon === 'hit-location'}
				<CardIcon label="HL" />
			{:else if part.icon === 'disorder'}
				<CardIcon label="D" />
			{:else if part.icon === 'pattern'}
				<CardIcon label="P" />
			{:else if part.icon === 'monster-resource'}
				<CardIcon label="MR" />
			{:else if part.icon === 'armor'}
				<ArmorPoint />
			{:else if part.icon === 'blue' || part.icon === 'red' || part.icon === 'green'}
				<AffinitySquare color={part.icon} />
			{:else if part.icon === 'head'}
				<HitLocationIcon location="head" decorative />
			{/if}
		</span>
	{/if}
{/each}

<style>
	/* Icons sit on the text line like a letter. */
	.icon {
		vertical-align: 0.1em;
	}
	.invert {
		filter: invert(1);
	}
</style>
