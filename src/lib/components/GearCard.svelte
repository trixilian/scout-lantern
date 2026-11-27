<script lang="ts">
	import type { Card, Glossary } from '$lib/types';
	import AffinityBoxes from './AffinityBoxes.svelte';
	import AffinityShape from './AffinityShape.svelte';
	import ArmorValue from './ArmorValue.svelte';
	import WeaponStats from './WeaponStats.svelte';
	import RulesText from './RulesText.svelte';
	import { formatSpecialRule } from '$lib/specialRules';
	import { findTerm } from '$lib/glossary';
	import { tooltip } from '$lib/tooltip';
	import type { Source } from '$lib/types';
	import { formatSeedPatternNumber, patternType } from '$lib/sources';

	/** `href`: when set, the whole card is a link to it (the term buttons stay clickable). */
	let {
		card,
		glossary,
		href,
		sources
	}: { card: Card; glossary: Glossary; href?: string; sources: Record<string, Source> } = $props();
	const EDGES = ['up', 'right', 'down', 'left'] as const;
	const pattern = $derived(patternType(card, sources));
</script>

<div
	class="card gear-card"
	class:has-stat-icon={card.armor_value !== undefined || card.weapon_stats !== undefined}
>
	{#if card.armor_value !== undefined}
		<div class="position-absolute top-0 start-0 m-2 armor-value">
			<ArmorValue value={card.armor_value} hit_location={card.hit_location ?? []}></ArmorValue>
		</div>
	{/if}
	{#each card.arrows ?? [] as edge (edge)}
		<span
			class="arrow-edge arrow-{edge}"
			title="A card {edge === 'up'
				? 'above'
				: edge === 'down'
					? 'below'
					: `to the ${edge}`} triggers an extra effect"
		>
			<span class="arrow"></span>
		</span>
	{/each}
	{#each EDGES as edge (edge)}
		{#if card.affinities?.[edge]}
			<span class="affinity-edge affinity-{edge}">
				<AffinityShape color={card.affinities[edge]} spot={edge} />
			</span>
		{/if}
	{/each}
	{#if card.weapon_stats}
		<div class="position-absolute top-0 start-0 m-2 armor-value">
			<WeaponStats weapon_stats={card.weapon_stats} />
		</div>
	{/if}
	{#if pattern !== undefined}
		<div
			class="data-pattern d-flex flex-column align-items-center position-absolute top-0 end-0 m-1"
			title="Pattern"
			data-pattern={pattern}
		>
			<i class="bi bi-hammer" aria-hidden="true"></i>
			{#if card.seed_pattern_number !== undefined}
				<span class="pattern-number">{formatSeedPatternNumber(card.seed_pattern_number)}</span>
			{/if}
		</div>
	{/if}

	<h2 class="gear-card-name text-center mt-3">
		{#if href}
			<!-- stretched-link covers the whole card with the link's click area. -->
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a class="stretched-link text-reset text-decoration-none" {href}>{card.name}</a>
		{:else}
			{card.name}
		{/if}
	</h2>
	<div class="gear-card-keywords d-flex flex-wrap justify-content-center">
		{#each card.keywords ?? [] as keyword (keyword)}
			<span>{keyword}</span>
		{/each}
	</div>
	<p class="gear-card-specialrules d-flex flex-wrap justify-content-center mt-auto mx-2">
		{#each card.special_rules ?? [] as rule (rule.name)}
			{@const term = findTerm(glossary, rule.name)}
			<span>
				{#if term}
					<button type="button" class="term" {@attach tooltip(term.text)}>
						{formatSpecialRule(rule)}
					</button>
				{:else}
					{formatSpecialRule(rule)}
				{/if}
			</span>
		{/each}
	</p>
	<div class="gear-card-rulestext mx-2 text-center">
		{#each card.center_affinity ?? [] as color, i (i)}
			<span class="affinity-center mb-1"><AffinityShape {color} spot="center" /></span>
		{/each}
		<p class="mb-0">
			{#if card.rules_text}
				<RulesText text={card.rules_text} />
			{/if}
		</p>
		{#if card.affinity_boxes}
			<AffinityBoxes affinity_boxes={card.affinity_boxes}></AffinityBoxes>
		{/if}
	</div>
</div>

<style>
	.gear-card {
		--gear-card-tint: #e9eded;
		/* Size factor for the card text and the weapon stats (WeaponStats reads it too).
		   Keywords, affinities and the armor shield keep their size. */
		--gear-card-scale: 1.2;

		aspect-ratio: 1;
		background: radial-gradient(
			circle at center,
			color-mix(in srgb, var(--gear-card-tint) 2%, white),
			var(--gear-card-tint)
		);
		border-radius: 1rem;
	}
	.gear-card-name {
		font-family: var(--font-display);
		font-stretch: 62.5%;
		font-weight: 500;
		font-size: calc(1rem * var(--gear-card-scale));
		margin: 0;
	}

	/* Padding in CSS, not px-3: Bootstrap's utilities are !important and would win.
	   The armor icon and weapon pill are absolute, so the text doesn't flow around them;
	   padding on both sides keeps the text clear of them and still centered on the card. */
	.gear-card-name,
	.gear-card-keywords {
		padding-inline: 1rem;
	}
	/* The icon wrapper ends 2.25rem from the left edge (m-2 plus 1.75rem), plus a small gap. */
	.has-stat-icon .gear-card-name,
	.has-stat-icon .gear-card-keywords {
		padding-inline: 2.5rem;
	}

	.gear-card-keywords {
		gap: 0 0.3em;
		font-style: italic;
		font-size: 0.6rem;
		margin: 0;
	}
	.gear-card-keywords span {
		white-space: nowrap;
	}
	.gear-card-keywords span:not(:last-child)::after {
		content: ',';
	}

	.gear-card-specialrules {
		gap: 0 0.3em;
		font-size: calc(0.7rem * var(--gear-card-scale));
		font-weight: 600;
		margin: 0;
	}
	.gear-card-specialrules span:not(:last-child)::after {
		content: ',';
	}

	/* A button, so the definition opens on hover, Tab and tap, but it looks like the text around it.
	   Positioned above the stretched card link (z-index 1), so a click opens the definition. */
	.term {
		position: relative;
		z-index: 2;
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		color: inherit;
		cursor: help;
		text-decoration: underline dotted;
		text-underline-offset: 0.15em;
	}

	.gear-card-rulestext {
		gap: 0 0.3em;
		font-size: calc(0.5rem * var(--gear-card-scale));
		font-weight: 400;
		margin: 0;
		margin-bottom: 1.1rem;
	}

	/* Wrappers that place the edge shapes: each spans its whole card edge and centers the shape
	   with flexbox, so no translate() lands it on a fraction of a pixel. */
	.affinity-edge {
		position: absolute;
		display: flex;
	}
	.affinity-up,
	.affinity-down {
		inset-inline: 0;
		justify-content: center;
	}
	.affinity-up {
		top: 0;
	}
	.affinity-down {
		bottom: 0;
	}
	.affinity-left,
	.affinity-right {
		inset-block: 0;
		align-items: center;
	}
	.affinity-left {
		left: 0;
	}
	.affinity-right {
		right: 0;
	}
	/* Arrow triangles pointing away from the card, like the affinity wrappers: each spans its
	   edge and centers the triangle, set in a little so an affinity on the same edge stays clear. */
	.arrow-edge {
		position: absolute;
		display: flex;
		--arrow-long: 0.7rem;
		--arrow-short: 0.4rem;
		--arrow-inset: 0.3rem;
	}
	.arrow {
		background: #222;
	}
	.arrow-up,
	.arrow-down {
		inset-inline: 0;
		justify-content: center;
	}
	.arrow-left,
	.arrow-right {
		inset-block: 0;
		align-items: center;
	}
	.arrow-up {
		top: var(--arrow-inset);
	}
	.arrow-down {
		bottom: var(--arrow-inset);
	}
	.arrow-left {
		left: var(--arrow-inset);
	}
	.arrow-right {
		right: var(--arrow-inset);
	}
	.arrow-up .arrow,
	.arrow-down .arrow {
		width: var(--arrow-long);
		height: var(--arrow-short);
	}
	.arrow-left .arrow,
	.arrow-right .arrow {
		width: var(--arrow-short);
		height: var(--arrow-long);
	}
	.arrow-up .arrow {
		clip-path: polygon(50% 0, 100% 100%, 0 100%);
	}
	.arrow-down .arrow {
		clip-path: polygon(0 0, 100% 0, 50% 100%);
	}
	.arrow-left .arrow {
		clip-path: polygon(0 50%, 100% 0, 100% 100%);
	}
	.arrow-right .arrow {
		clip-path: polygon(0 0, 100% 50%, 0 100%);
	}
	.armor-value {
		width: 1.75rem;
	}
	/* Several center squares (Death Mehndi has three) sit side by side; their strokes are
	   part of the shape, so they need little extra space. */
	.affinity-center {
		display: inline-block;
		margin-inline: 0.05rem;
	}
	.data-pattern[data-pattern='pattern'] {
		color: #8a8a8a;
	}
	.data-pattern[data-pattern='seed-pattern'] {
		color: #b8902f;
	}
	.data-pattern {
		font-size: calc(0.6rem * var(--gear-card-scale));
		line-height: 1;
	}
	.pattern-number {
		font-size: calc(0.4rem * var(--gear-card-scale));
		font-weight: 600;
	}
</style>
