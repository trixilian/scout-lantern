import {
	CATEGORIES,
	SOURCE_TYPES,
	type Category,
	type Expansion,
	type Source,
	type SourceType
} from './types';

export type GroupState = 'all' | 'some' | 'none';

export const groupState = (tickedIds: string[], groupIds: string[]): GroupState => {
	let didFind = false;
	let didNotFind = false;
	for (const groupId of groupIds) {
		if (tickedIds.includes(groupId)) {
			didFind = true;
		} else {
			didNotFind = true;
		}
	}
	if (didFind && !didNotFind) {
		return 'all';
	}
	if (didFind && didNotFind) {
		return 'some';
	}
	return 'none';
};

/**
 * The ticked ids after ticking (`checked`) or unticking every id of a group. Returns a new
 * array, so assigning it to $state updates the page.
 */
export const setGroup = (tickedIds: string[], groupIds: string[], checked: boolean): string[] =>
	checked
		? [...tickedIds, ...groupIds.filter((id) => !tickedIds.includes(id))]
		: tickedIds.filter((id) => !groupIds.includes(id));

/** The expansion ids per product category, in CATEGORIES order; empty categories left out */
export const expansionsByCategory = (
	expansions: Record<string, Expansion>
): { category: Category; ids: string[] }[] =>
	CATEGORIES.map((category) => ({
		category,
		ids: Object.keys(expansions).filter((id) => expansions[id].category === category)
	})).filter((group) => group.ids.length > 0);

/** The source ids per source type, in SOURCE_TYPES order; empty types left out. */
export const sourcesByType = (
	sources: Record<string, Source>
): { type: SourceType; ids: string[] }[] =>
	SOURCE_TYPES.map((type) => ({
		type,
		ids: Object.keys(sources).filter((id) => sources[id].type === type)
	})).filter((group) => group.ids.length > 0);
