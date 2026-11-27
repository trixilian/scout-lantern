/**
 * Shape of static/data/cards.json.
 * Format `version` 12 (see DATA_VERSION below).
 *
 * Fields that don't apply to a card are left out of the JSON (never null), so they are
 * optional (`?`) here and read as `undefined`.
 */

/**
 * A gear-card combat stat: a number, "*" for a special/variable value, or a capital letter
 * the rules text defines (Blood Plasma Gun: speed X, strength Z)
 */
export type Stat = number | string;

/** Affinity colors. The contract enumerates exactly these three. */
export const AFFINITY_COLORS = ['red', 'green', 'blue'] as const;

/** Affinity edge color. */
export type AffinityColor = (typeof AFFINITY_COLORS)[number];

/** Affinity symbol in the affinity boxes */
export type AffinitySymbol =
	'red-square' | 'green-square' | 'blue-square' | 'red-puzzle' | 'green-puzzle' | 'blue-puzzle';

export const HIT_LOCATIONS = ['head', 'arms', 'chest', 'waist', 'legs'] as const;

/** Body location an armor card protects. */
export type HitLocation = (typeof HIT_LOCATIONS)[number];

/** Product categories of the expansions, in display order. */
export const CATEGORIES = [
	'core-game',
	'large-expansion',
	'monster-expansion',
	'gameplay-expansion',
	'vignette-expansion',
	'wanderer-expansion',
	'philosophy-expansion',
	'pillar-expansion',
	'seed-pattern-survivor',
	'legendary-survivor',
	'indomitable-survivor',
	'character-expansion',
	'promotion'
] as const;

export type Category = (typeof CATEGORIES)[number];

/** How a card can be obtained, in display order. */
export const SOURCE_TYPES = [
	'starting',
	'location',
	'craftable',
	'meal',
	'pattern',
	'seed-pattern',
	'hunt-event',
	'terrain',
	'showdown',
	'other',
	'rare'
] as const;

/** One source type, e.g. "location" for Bone Smith. */
export type SourceType = (typeof SOURCE_TYPES)[number];

/** An expansion's display name and product category. */
export interface Expansion {
	/** E.g. "Core Game". */
	name: string;
	category: Category;
}

/** A source's display name. */
export interface Source {
	/** E.g. "Bone Smith". */
	name: string;
	/** groups the sources, e.g. all settlement locations. */
	type: SourceType;
}

/** An affinity bonus box: the affinities it needs and the bonus it gives. */
export interface AffinityBox {
	affinities: AffinitySymbol[];
	effect: string;
}

/** The four card edges as directions (`up` is the top edge), in the order the data lists them. */
export const DIRECTIONS = ['up', 'right', 'down', 'left'] as const;

export type Direction = (typeof DIRECTIONS)[number];

/** The four card edges, named as directions (`up` is the top edge). Only edges with a color are present. */
export interface Affinities {
	up?: AffinityColor;
	right?: AffinityColor;
	down?: AffinityColor;
	left?: AffinityColor;
}

/** A weapon's combat stats. A stat missing from the card data is left out. */
export interface WeaponStats {
	speed?: Stat;
	accuracy?: Stat;
	strength?: Stat;
}

/** A special rule of the card, e.g. "Reach 2" as `{ name: 'Reach', value: 2 }`. */
export interface SpecialRule {
	name: string;
	/** A number (2 in "Reach 2") or text ("1d10" in "Barbed 1d10", "Phoenix" in "Meal - Phoenix"). Absent for rules without one, e.g. "Frail". */
	value?: string | number;
}

export interface Card {
	// Always present.
	id: string;
	name: string;
	/** Expansion id, e.g. "core": a key of `CardData.expansions`. */
	expansion: string;

	// Left out when they don't apply to a card.
	keywords?: string[];
	rules_text?: string;
	/** Ids of the ways to obtain the card, e.g. `["bm"]`: keys of `CardData.sources`. Usually one. */
	source?: string[];
	/** Number printed on a seed pattern card. Not every seed pattern card prints one. */
	seed_pattern_number?: number;
	/** Armor points on armor cards. */
	armor_value?: number;
	/** Locations this card's armor protects. Usually one, occasionally more. */
	hit_location?: HitLocation[];
	/** Speed, accuracy and strength on weapon cards. */
	weapon_stats?: WeaponStats;
	/** Drawn as the card's special-rules line; not repeated in `rules_text`. */
	special_rules?: SpecialRule[];
	/** Card edges with a color. Absent when every edge is blank. */
	affinities?: Affinities;
	/** Affinity boxes in the symbol: effect style */
	affinity_boxes?: AffinityBox[];
	/** Colors of the large bonus affinity squares in the middle of the card, left to right. */
	center_affinity?: AffinityColor[];
	/**
	 * Edges with an arrow triangle pointing away from the card: a card placed on that side
	 * triggers an extra effect, described in `rules_text`.
	 */
	arrows?: Direction[];
}

/** One Living Glossary entry. */
export interface GlossaryTerm {
	/** Title as in the glossary, e.g. "Reach X". */
	title: string;
	/** The definition, with the card-text symbol markup, e.g. `(a)`. */
	text: string;
	/** Date the entry was last changed, `YYYY-MM-DD`. */
	updated: string;
}

/**
 * Living Glossary definitions of the gear terms. The text is copyrighted: show `source`,
 * `url` and `copyright` as credit wherever a definition is shown.
 */
export interface Glossary {
	source: string;
	url: string;
	copyright: string;
	/** Date the glossary was downloaded, `YYYY-MM-DD`. */
	retrieved: string;
	/**
	 * Key: the lowercase rule name without its value, so `rule.name.toLowerCase()` finds it
	 * ("Reach" finds "reach"). Not every term has an entry: a lookup can be `undefined`.
	 */
	terms: Record<string, GlossaryTerm>;
}

/** Card data format version this frontend is written against. */
export const DATA_VERSION = 12;

export interface CardData {
	/** Format version. Bumped on breaking shape changes. */
	version: number;
	/** ISO 8601 timestamp of the export. */
	generated: string;
	/** Every expansion id the cards use, in display order (Core Game first). */
	expansions: Record<string, Expansion>;
	/**
	 * Every source id the cards use, in display order: by type (the order of SOURCE_TYPES),
	 * then by name.
	 */
	sources: Record<string, Source>;
	cards: Card[];
	/** Definitions for the terms on the cards, with the credit. */
	glossary: Glossary;
}
