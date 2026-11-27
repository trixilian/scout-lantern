import type { Card, Source } from '$lib/types';

/**
 * The source ids each expansion's cards use, by expansion id, e.g. `{ core: ['bs', 'bm'] }`.
 * Each list follows the display order of `sources`. A source used in several
 * expansions (Rare Gear) is in each of their lists; expansions without sources are left out.
 */
export const sourcesByExpansion = (
	cards: Card[],
	sources: Record<string, Source>
): Record<string, string[]> => {
	const used: Record<string, Set<string>> = {};
	for (const card of cards) {
		if (card.source === undefined) continue;
		const ids = (used[card.expansion] ??= new Set());
		for (const id of card.source) ids.add(id);
	}

	// Filtering the keys of `sources` keeps their order, so nothing needs sorting.
	return Object.fromEntries(
		Object.entries(used).map(([expansion, ids]) => [
			expansion,
			Object.keys(sources).filter((id) => ids.has(id))
		])
	);
};

/**
 * Which pattern hammer the card shows: "seed-pattern" when one of its sources is a seed
 * pattern, "pattern" when one is a pattern, undefined for every other card
 */
export const patternType = (
	card: Card,
	sources: Record<string, Source>
): 'pattern' | 'seed-pattern' | undefined => {
	const cardSources = card.source ?? [];

	for (const sourceId of cardSources) {
		const type = sources[sourceId]?.type;
		switch (type) {
			case 'pattern':
				return type;
			case 'seed-pattern':
				return type;
		}
	}
	return undefined;
};

/** A seed pattern number with 3 digits: 3 is "003", -19 is "-019" (the sign doesnt count). */
export const formatSeedPatternNumber = (n: number): string =>
	(n < 0 ? '-' : '') + String(Math.abs(n)).padStart(3, '0');
