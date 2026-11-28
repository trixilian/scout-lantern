// Card text markup: [...], (a), (m) and <R>. The capture group makes split() keep the pieces.
const MARKUP = /(\[[^\]]*\]|\(a\)|\(m\)|<R>)/;

// "[3]" or "[X]": stays plain text
const PLAIN_BRACKET = /^\[(\d+|[A-Z])\]$/;

// The icons, by their markup in the card text.
const ICONS: Record<string, string> = {
	'(a)': 'activation',
	'(m)': 'movement',
	'<R>': 'reflex',
	'[AI]': 'ai',
	'[HL]': 'hit-location',
	'[D]': 'disorder',
	'[P]': 'pattern',
	'[MR]': 'monster-resource',
	'[A]': 'armor',
	'[b]': 'blue',
	'[r]': 'red',
	'[g]': 'green',
	'[head]': 'head'
};

export type MarkupPart =
	{ type: 'text'; text: string } | { type: 'term'; text: string } | { type: 'icon'; icon: string };

export const parseMarkup = (text: string): MarkupPart[] => {
	let splitText = text.split(MARKUP);
	splitText = splitText.filter((text) => text !== '');
	const markupParts = splitText.map((text): MarkupPart => {
		// icons first, [D] would otherwise count as a plain letter
		if (text in ICONS) return { type: 'icon', icon: ICONS[text] };
		if (PLAIN_BRACKET.test(text)) return { type: 'text', text };
		if (text.startsWith('[')) return { type: 'term', text: text.slice(1, -1) };
		return { type: 'text', text };
	});
	return markupParts;
};
