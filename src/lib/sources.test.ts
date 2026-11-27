import { describe, it, expect } from 'vitest';
import type { Card, Source } from '$lib/types';
import { formatSeedPatternNumber, patternType, sourcesByExpansion } from './sources';

// In display order, as in the data (by type, then by name).
const sources: Record<string, Source> = {
	bs: { name: 'Barber Surgeon', type: 'location' },
	bm: { name: 'Bone Smith', type: 'location' },
	k: { name: 'Kingsmith', type: 'location' },
	pt: { name: 'Pattern', type: 'pattern' },
	spt: { name: 'Seed Pattern', type: 'seed-pattern' },
	ter: { name: 'Showdown Terrain', type: 'terrain' },
	rg: { name: 'Rare Gear', type: 'rare' }
};

const card = (id: string, expansion: string, ...source: string[]): Card => ({
	id,
	name: id,
	expansion,
	...(source.length && { source })
});

describe('sourcesByExpansion', () => {
	it('lists the source ids each expansion uses', () => {
		const cards = [card('a', 'core', 'bm'), card('b', 'gce', 'k')];
		expect(sourcesByExpansion(cards, sources)).toEqual({ core: ['bm'], gce: ['k'] });
	});

	it('lists each source once per expansion', () => {
		const cards = [card('a', 'core', 'bm'), card('b', 'core', 'bm')];
		expect(sourcesByExpansion(cards, sources)).toEqual({ core: ['bm'] });
	});

	it('lists every source of a card with several', () => {
		const cards = [card('a', 'core', 'bm', 'ter')];
		expect(sourcesByExpansion(cards, sources)).toEqual({ core: ['bm', 'ter'] });
	});

	it('orders the sources like `sources`, not by the cards', () => {
		const cards = [
			card('a', 'core', 'rg'),
			card('b', 'core', 'ter', 'bm'),
			card('c', 'core', 'bs')
		];
		expect(sourcesByExpansion(cards, sources)).toEqual({ core: ['bs', 'bm', 'ter', 'rg'] });
	});

	it('lists a source in every expansion that uses it', () => {
		const cards = [card('a', 'core', 'rg'), card('b', 'gce', 'rg')];
		expect(sourcesByExpansion(cards, sources)).toEqual({ core: ['rg'], gce: ['rg'] });
	});

	it('leaves out cards without a source, and expansions with none', () => {
		const cards = [card('a', 'core'), card('b', 'gce', 'k')];
		expect(sourcesByExpansion(cards, sources)).toEqual({ gce: ['k'] });
	});
});

describe('patternType', () => {
	it('is "pattern" for a card from a pattern', () => {
		expect(patternType(card('a', 'gce', 'pt'), sources)).toBe('pattern');
	});

	it('is "seed-pattern" for a card from a seed pattern', () => {
		expect(patternType(card('a', 'gce', 'spt'), sources)).toBe('seed-pattern');
	});

	it('finds the pattern among several sources', () => {
		expect(patternType(card('a', 'gce', 'bm', 'pt'), sources)).toBe('pattern');
	});

	it('is undefined for other cards and cards without a source', () => {
		expect(patternType(card('a', 'core', 'bm', 'ter'), sources)).toBeUndefined();
		expect(patternType(card('a', 'core'), sources)).toBeUndefined();
	});

	it('is undefined for a source missing from `sources`', () => {
		expect(patternType(card('a', 'core', 'xx'), sources)).toBeUndefined();
	});
});

describe('formatSeedPatternNumber', () => {
	it('pads to 3 digits', () => {
		expect(formatSeedPatternNumber(3)).toBe('003');
		expect(formatSeedPatternNumber(12)).toBe('012');
		expect(formatSeedPatternNumber(123)).toBe('123');
	});

	it('puts the minus in front of the 3 digits', () => {
		expect(formatSeedPatternNumber(-19)).toBe('-019');
		expect(formatSeedPatternNumber(-3)).toBe('-003');
	});
});
