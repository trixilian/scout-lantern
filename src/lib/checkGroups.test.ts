import { describe, it, expect } from 'vitest';
import type { Expansion, Source } from './types';
import { expansionsByCategory, groupState, setGroup, sourcesByType } from './checkGroups';

describe('groupState', () => {
	it('is "all" when every id of the group is selected', () => {
		expect(groupState(['a', 'b', 'x'], ['a', 'b'])).toBe('all');
	});

	it('is "some" when only part of the group is selcted', () => {
		expect(groupState(['a', 'x'], ['a', 'b'])).toBe('some');
	});

	it('is "none" when no id of the group is selected', () => {
		expect(groupState(['x'], ['a', 'b'])).toBe('none');
		expect(groupState([], ['a', 'b'])).toBe('none');
	});
});

describe('setGroup', () => {
	it('adds the missing ids of the group after the selected ones, without duplicates', () => {
		expect(setGroup(['a', 'x'], ['a', 'b', 'c'], true)).toEqual(['a', 'x', 'b', 'c']);
	});

	it('removes only the ids of the group.', () => {
		expect(setGroup(['a', 'x', 'b'], ['a', 'b', 'c'], false)).toEqual(['x']);
	});

	it('returns a new array and leaves the old one as it is', () => {
		const selected = ['a'];
		setGroup(selected, ['b'], true);
		setGroup(selected, ['a'], false);
		expect(selected).toEqual(['a']);
	});
});

describe('expansionsByCategory', () => {
	const expansions: Record<string, Expansion> = {
		gorm: { name: 'Gorm Expansion', category: 'monster-expansion' },
		core: { name: 'Core Game', category: 'core-game' },
		dk: { name: 'Dragon King Expansion', category: 'monster-expansion' },
		wago: { name: 'Wanderer - Goth', category: 'wanderer-expansion' }
	};

	it('groups the ids by category in CATEGORIES order and keeps their order inside', () => {
		expect(expansionsByCategory(expansions)).toEqual([
			{ category: 'core-game', ids: ['core'] },
			{ category: 'monster-expansion', ids: ['gorm', 'dk'] },
			{ category: 'wanderer-expansion', ids: ['wago'] }
		]);
	});

	it('leaves out categories that have no expansion', () => {
		const categories = expansionsByCategory(expansions).map((group) => group.category);
		expect(categories).not.toContain('large-expansion');
	});
});

describe('sourcesByType', () => {
	const sources: Record<string, Source> = {
		rg: { name: 'Rare Gear', type: 'rare' },
		bm: { name: 'Bone Smith', type: 'location' },
		sg: { name: 'Starting Gear', type: 'starting' },
		bs: { name: 'Blacksmith', type: 'location' }
	};

	it('groups the source ids by type in SOURCE_TYPES order and keeps their order inside', () => {
		expect(sourcesByType(sources)).toEqual([
			{ type: 'starting', ids: ['sg'] },
			{ type: 'location', ids: ['bm', 'bs'] },
			{ type: 'rare', ids: ['rg'] }
		]);
	});

	it('leaves out types that have no source', () => {
		const types = sourcesByType(sources).map((group) => group.type);
		expect(types).not.toContain('meal');
	});
});
