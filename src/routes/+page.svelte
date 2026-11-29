<script lang="ts">
	import type { Card } from '$lib/types';
	import type { PageData } from './$types';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { onDestroy } from 'svelte';
	import GearCard from '$lib/components/GearCard.svelte';
	import { parseQuery } from '$lib/query';
	import { feedbackUrl } from '$lib/feedback';
	import { resolve } from '$app/paths';
	import { groupByExpansion } from '$lib/sections';

	let { data }: { data: PageData } = $props();

	let rawQuery = $state(page.url.searchParams.get('q') ?? '');
	const parsed = $derived(parseQuery(rawQuery));
	const results = $derived(data.search(parsed));

	const sections = $derived(groupByExpansion(results, Object.keys(data.expansions)));
	const expansionName = (id: string) => data.expansions[id]?.name ?? id;

	let timer: ReturnType<typeof setTimeout>;
	onDestroy(() => clearTimeout(timer));

	let searchInput: HTMLInputElement;

	/** "f" anywhere on the page puts the cursor in the search bar, unless something is being typed. */
	function focusSearchOnF(e: KeyboardEvent) {
		if (e.key !== 'f' || e.metaKey || e.ctrlKey || e.altKey) return; // Keep Cmd+F (find) working
		const target = e.target;
		if (
			target instanceof HTMLInputElement ||
			target instanceof HTMLTextAreaElement ||
			target instanceof HTMLSelectElement
		) {
			return; // Typing an "f" into a field
		}
		// The focus moves during keydown; without this the "f" would be typed into the search bar.
		e.preventDefault();
		searchInput.focus();
	}

	/** Mirror the search term into ?q= (debounced) so the URL stays shareable. */
	function syncUrl() {
		clearTimeout(timer);
		timer = setTimeout(() => {
			const url = new URL(page.url);
			if (rawQuery) url.searchParams.set('q', rawQuery);
			else url.searchParams.delete('q');

			// page.url already includes any base path; only its search params change here
			// eslint-disable-next-line svelte/no-navigation-without-resolve
			goto(url, { keepFocus: true, replaceState: true, noScroll: true });
		}, 300);
	}
</script>

<svelte:head>
	<title>Scout Lantern</title>
</svelte:head>

<svelte:window onkeydown={focusSearchOnF} />

<header class="sticky-top">
	<search>
		<form
			class="p-2 col-12 col-sm-8 p-sm-4 mx-sm-auto"
			onsubmit={(e) => {
				e.preventDefault();
				syncUrl();
			}}
		>
			<label class="visually-hidden" for="q">Search gear</label>
			<div class="input-group">
				<span class="input-group-text d-none d-sm-flex"
					><i class="bi bi-search" aria-hidden="true"></i></span
				>
				<input
					oninput={syncUrl}
					class="form-control"
					id="q"
					type="search"
					name="q"
					bind:value={rawQuery}
					bind:this={searchInput}
					placeholder="Search gear…"
					aria-describedby="q-warnings"
				/>
				<button class="btn btn-dark" type="submit" aria-label="Search"
					><span class="d-none d-sm-inline">Search</span>
					<i class="bi bi-search d-sm-none" aria-hidden="true"></i></button
				>
				<a
					class="btn btn-outline-dark"
					style="--bs-btn-bg: var(--bs-body-bg)"
					href={resolve(`/advanced?${new URLSearchParams({ q: rawQuery })}`)}
					aria-label="Advanced search"
				>
					<i class="bi bi-sliders" aria-hidden="true"></i>
					<span class="d-none d-sm-inline">Advanced</span>
				</a>
			</div>
			<ul id="q-warnings" class="list-unstyled form-text mb-0" aria-live="polite">
				{#each parsed.warnings as warning, i (i)}
					<li class="mt-1">
						<i class="bi bi-exclamation-triangle me-1" aria-hidden="true"></i>{warning}
					</li>
				{/each}
			</ul>
		</form>
	</search>
</header>

<div class="gear-card-grid mx-2 mb-5">
	<!-- Every expansion flows inline in the grid, so the cards stay in their columns. A line
	     runs up the gap left of its first card and over all its cards, with the name on it;
	     it continues on the next row when the cards wrap. -->
	{#each sections as section (section.expansion)}
		<!-- Phones only: there, each expansion gets a normal heading line. -->
		<h2 class="section-heading h5 border-bottom border-dark-subtle pb-1 mb-0">
			{expansionName(section.expansion)}
		</h2>
		{#each section.cards as card, j (card.id)}
			<div
				class="section-card"
				class:section-first={j === 0}
				class:section-last={j === section.cards.length - 1}
				style:--section-count={section.cards.length}
			>
				{#if j === 0}
					<span class="section-label" title={expansionName(section.expansion)}>
						{expansionName(section.expansion)}
					</span>
				{/if}
				{@render gearCard(card)}
			</div>
		{/each}
	{/each}
</div>

{#snippet gearCard(card: Card)}
	<GearCard
		{card}
		glossary={data.glossary}
		href={resolve(`/card?id=${card.id}`)}
		sources={data.sources}
	/>
{/snippet}

<footer class="small text-body-secondary text-center px-2 mb-4">
	Unofficial fan project. Card text and rule definitions © Kingdom Death; definitions from the
	<!-- An external link from the card data, so resolve() (which adds the base path) doesn't apply. -->
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a href={data.glossary.url}>Living Glossary</a>.
	<br />
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a href={feedbackUrl()} target="_blank" rel="noreferrer">Send feedback</a>
</footer>

<style>
	.gear-card-grid {
		/* Card width scales with the viewport, bounded at 11rem and 14.5rem.
		   minmax() can't do this: a fixed max pins every track to that max.
		   Variables, so the section lines can reach into the gap. */
		--card-width: clamp(11rem, 28vw, 14.5rem);
		--grid-gap: 0.5rem;
		display: grid;
		grid-template-columns: repeat(auto-fill, var(--card-width));
		justify-content: center;
		gap: var(--grid-gap);
	}
	/* Phones only (shown in the media query below). */
	.section-heading {
		display: none;
		grid-column: 1 / -1;
	}

	/* A card in the results: room above it for its expansion's line and name. */
	.section-card {
		position: relative;
		padding-top: 1.2rem;
	}
	/* The line over the card, reaching into half the gap on both sides so it runs on to the
	   next card of the same expansion. The last card stops at its own edge, which leaves a
	   small break before the next expansion. */
	.section-card::before {
		content: '';
		position: absolute;
		top: 0.6rem;
		left: calc(var(--grid-gap) / -2);
		right: calc(var(--grid-gap) / -2);
		border-top: var(--bs-border-width) solid var(--bs-dark-border-subtle);
		pointer-events: none;
	}
	.section-last::before {
		right: 0;
	}
	/* The first card also gets the vertical part, in the gap on its left, round the corner. */
	.section-first::before {
		bottom: 0;
		border-left: var(--bs-border-width) solid var(--bs-dark-border-subtle);
		border-top-left-radius: 0.5rem;
	}
	/* The name sits on the line like a legend; it may be as wide as the expansion's cards. */
	.section-label {
		position: absolute;
		z-index: 1;
		top: 0.15rem;
		left: 0.4rem;
		max-width: calc(
			var(--section-count) * var(--card-width) + (var(--section-count) - 1) * var(--grid-gap) -
				0.8rem
		);
		padding-inline: 0.25rem;
		background: var(--bs-body-bg);
		font-size: 0.75rem;
		font-weight: 600;
		line-height: 1;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	/* Phones: each expansion gets a normal heading line instead of the inline line. */
	@media (max-width: 575.98px) {
		.section-heading {
			display: block;
		}
		.section-heading:not(:first-child) {
			margin-top: 1rem;
		}
		.section-card {
			padding-top: 0;
		}
		.section-card::before,
		.section-label {
			display: none;
		}
	}
	@media (max-width: 575.98px) {
		#q {
			border-top-left-radius: var(--bs-border-radius);
			border-bottom-left-radius: var(--bs-border-radius);
		}
	}
</style>
