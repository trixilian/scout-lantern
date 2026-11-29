<script lang="ts">
	import type { PageData } from './$types';
	import { DIRECTIONS, HIT_LOCATIONS } from '$lib/types';
	import { NUMBER_FILTERS, type NumberKey } from '$lib/filter';
	import { CLAUSE_OPS } from '$lib/query';
	import { untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { buildQuery, type AdvancedSearchForm } from '$lib/buildQuery';
	import { expansionsByCategory, groupState, setGroup, sourcesByType } from '$lib/checkGroups';
	import type { Category, SourceType } from '$lib/types';
	import HitLocationIcon from '$lib/components/icons/HitLocationIcon.svelte';
	import AffinityPicker from '$lib/components/AffinityPicker.svelte';

	// In the order printed on weapon cards.
	const WEAPON_STATS: NumberKey[] = ['spd', 'acc', 'str'];

	let { data }: { data: PageData } = $props();
	const expansionIds = $derived(Object.keys(data.expansions));
	const sourceIds = $derived(Object.keys(data.sources));

	const CATEGORY_LABELS: Record<Category, string> = {
		'core-game': 'Core game',
		'large-expansion': 'Large expansions',
		'monster-expansion': 'Monster expansions',
		'gameplay-expansion': 'Gameplay expansions',
		'vignette-expansion': 'Vignettes',
		'wanderer-expansion': 'Wanderers',
		'philosophy-expansion': 'Philosophies',
		'pillar-expansion': 'Pillars',
		'seed-pattern-survivor': 'Seed pattern survivors',
		'legendary-survivor': 'Legendary survivors',
		'indomitable-survivor': 'Indomitable survivors',
		'character-expansion': 'Characters',
		promotion: 'Promotions'
	};
	const SOURCE_TYPE_LABELS: Record<SourceType, string> = {
		starting: 'Starting gear',
		location: 'Settlement locations',
		craftable: 'Craftable',
		meal: 'Meals',
		pattern: 'Patterns',
		'seed-pattern': 'Seed patterns',
		'hunt-event': 'Hunt events',
		terrain: 'Showdown terrain',
		showdown: 'Showdown rewards',
		other: 'Other',
		rare: 'Rare gear'
	};
	// Too few expansions in these for a group checkbox. A group with a single entry gets none either.
	const NO_GROUP_CHECKBOX: Category[] = ['core-game', 'large-expansion'];

	type CheckGroup = { id: string; label: string; ids: string[]; groupCheckbox: boolean };
	const expansionGroups = $derived<CheckGroup[]>(
		expansionsByCategory(data.expansions).map((group) => ({
			id: group.category,
			label: CATEGORY_LABELS[group.category],
			ids: group.ids,
			groupCheckbox: group.ids.length > 1 && !NO_GROUP_CHECKBOX.includes(group.category)
		}))
	);
	const sourceGroups = $derived<CheckGroup[]>(
		sourcesByType(data.sources).map((group) => ({
			id: group.type,
			label: SOURCE_TYPE_LABELS[group.type],
			ids: group.ids,
			groupCheckbox: group.ids.length > 1
		}))
	);

	// Every expansion and source is checked at the start: the form begins without e: or src:.
	// The starting value is read once on purpose; untrack() tells Svelte so (no warning).
	let form = $state<AdvancedSearchForm>({
		text: '',
		expansions: untrack(() => Object.keys(data.expansions)),
		sources: untrack(() => Object.keys(data.sources)),
		hitLocations: [],
		affinities: { up: null, right: null, down: null, left: null, center: null },
		arrows: [],
		stats: {
			spd: { op: '=', value: null },
			acc: { op: '=', value: null },
			str: { op: '=', value: null },
			arm: { op: '=', value: null }
		}
	});
</script>

<svelte:head>
	<title>Advanced search - Scout Lantern</title>
</svelte:head>

<!-- A collapsible list of checkboxes in groups: "Check all" / "Uncheck all", and per group
     a checkbox that ticks the whole group (dash when only some are ticked).
     No bind:group here: both lists share this snippet, and bind:group would make all their
     checkboxes one group, so unticking an expansion would write the sources into it too. -->
{#snippet checkTree(
	key: 'expansions' | 'sources',
	groups: CheckGroup[],
	allIds: string[],
	names: Record<string, { name: string }>
)}
	{@const ticked = form[key].length}
	<details>
		<summary>
			{ticked === allIds.length ? `All ${key}` : `${ticked} of ${allIds.length} ${key}`}
		</summary>
		<div class="d-flex gap-2 my-2">
			<!-- type="button": inside a form a button submits by default -->
			<button
				type="button"
				class="btn btn-sm btn-outline-secondary"
				onclick={() => (form[key] = [...allIds])}>Check all</button
			>
			<button
				type="button"
				class="btn btn-sm btn-outline-secondary"
				onclick={() => (form[key] = [])}>Uncheck all</button
			>
		</div>
		{#each groups as group (group.id)}
			{@const state = groupState(form[key], group.ids)}
			<fieldset class="mb-2">
				<legend class="small fw-semibold mb-1">
					{#if group.groupCheckbox}
						<div class="form-check">
							<input
								class="form-check-input"
								type="checkbox"
								id="{key}-group-{group.id}"
								checked={state === 'all'}
								indeterminate={state === 'some'}
								onchange={(event) =>
									(form[key] = setGroup(form[key], group.ids, event.currentTarget.checked))}
							/>
							<label class="form-check-label" for="{key}-group-{group.id}">{group.label}</label>
						</div>
					{:else}
						{group.label}
					{/if}
				</legend>
				{#each group.ids as id (id)}
					<div class="form-check form-check-inline">
						<input
							class="form-check-input"
							type="checkbox"
							id="{key}-{id}"
							checked={form[key].includes(id)}
							onchange={(event) =>
								(form[key] = setGroup(form[key], [id], event.currentTarget.checked))}
						/>
						<label class="form-check-label" for="{key}-{id}">{names[id].name}</label>
					</div>
				{/each}
			</fieldset>
		{/each}
	</details>
{/snippet}

<!-- One row per stat: the name on the left, operator and number on the right. -->
{#snippet statRow(key: NumberKey)}
	{@const label = NUMBER_FILTERS[key].label}
	<div class="row mb-3">
		<label class="col-sm-3 col-form-label" for="stat-{key}">{label}</label>
		<div class="col-sm-9">
			<div class="input-group">
				<select
					class="form-select flex-grow-0 w-auto"
					aria-label="{label} comparison"
					bind:value={form.stats[key].op}
				>
					{#each CLAUSE_OPS as op (op)}
						<option value={op}>{op}</option>
					{/each}
				</select>
				<input
					class="form-control stat-value"
					type="number"
					inputmode="numeric"
					min="0"
					max="99"
					id="stat-{key}"
					bind:value={form.stats[key].value}
				/>
			</div>
		</div>
	</div>
{/snippet}

<div class="p-2 col-12 col-sm-8 p-sm-4 mx-sm-auto">
	<a
		class="d-inline-block mb-2 link-underline link-underline-opacity-0 link-underline-opacity-75-hover"
		href={resolve('/')}
	>
		<i class="bi bi-arrow-left" aria-hidden="true"></i> Back to search
	</a>
	<h1>Advanced search</h1>
	<form
		class="advanced-search-form"
		onsubmit={(e) => {
			e.preventDefault();
			const params = new URLSearchParams({ q: buildQuery(form, expansionIds, sourceIds) });
			goto(resolve(`/?${params}`));
		}}
	>
		<h2 class="h5 border-bottom pb-1 mt-4 mb-3">General</h2>
		<div class="row mb-3">
			<label class="col-sm-3 col-form-label" for="text">Text</label>
			<div class="col-sm-9">
				<input class="form-control" id="text" type="text" bind:value={form.text} />
			</div>
		</div>
		<fieldset class="row mb-3">
			<legend class="col-sm-3 col-form-label pt-0">Expansions</legend>
			<div class="col-sm-9">
				{@render checkTree('expansions', expansionGroups, expansionIds, data.expansions)}
			</div>
		</fieldset>
		<fieldset class="row mb-3">
			<legend class="col-sm-3 col-form-label pt-0">Sources</legend>
			<div class="col-sm-9">
				{@render checkTree('sources', sourceGroups, sourceIds, data.sources)}
			</div>
		</fieldset>

		<h2 class="h5 border-bottom pb-1 mt-4 mb-3">Affinities</h2>
		<fieldset class="row mb-3">
			<legend class="col-sm-3 col-form-label pt-0">Edges and center</legend>
			<div class="col-sm-9">
				<AffinityPicker bind:value={form.affinities} />
			</div>
		</fieldset>
		<fieldset class="row mb-3">
			<legend class="col-sm-3 col-form-label pt-0">Arrows</legend>
			<div class="col-sm-9">
				{#each DIRECTIONS as direction (direction)}
					<div class="form-check form-check-inline">
						<input
							class="form-check-input"
							type="checkbox"
							id="arrow-{direction}"
							value={direction}
							bind:group={form.arrows}
						/>
						<label class="form-check-label text-capitalize" for="arrow-{direction}">
							{direction}
						</label>
					</div>
				{/each}
				<div class="form-text">A card on that side of it triggers an extra effect.</div>
			</div>
		</fieldset>
		<h2 class="h5 border-bottom pb-1 mt-4 mb-3">Weapon</h2>
		{#each WEAPON_STATS as key (key)}
			{@render statRow(key)}
		{/each}

		<h2 class="h5 border-bottom pb-1 mt-4 mb-3">Armor</h2>
		<fieldset class="row mb-3">
			<legend class="col-sm-3 col-form-label pt-0">Hit locations</legend>
			<div class="col-sm-9">
				{#each HIT_LOCATIONS as hitLocation (hitLocation)}
					<div class="form-check form-check-inline">
						<input
							class="form-check-input"
							type="checkbox"
							id="loc-{hitLocation}"
							value={hitLocation}
							bind:group={form.hitLocations}
						/>
						<label class="form-check-label text-capitalize" for="loc-{hitLocation}">
							<HitLocationIcon location={hitLocation} decorative />
							{hitLocation}
						</label>
					</div>
				{/each}
			</div>
		</fieldset>
		{@render statRow('arm')}

		<div class="row mt-4">
			<div class="col-sm-9 offset-sm-3">
				<button type="submit" class="btn btn-dark">Search</button>
			</div>
		</div>
	</form>
</div>

<style>
	/* Stat values have at most two digits. The input group would otherwise stretch the
	   field to the full width; the extra rem leaves room for the spinner arrows. */
	.input-group > .stat-value {
		flex: 0 0 auto;
		width: 5rem;
	}
</style>
