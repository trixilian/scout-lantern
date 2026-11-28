import { describe, it, expect } from 'vitest';
import { parseMarkup } from './markup';

const text = (text: string) => ({ type: 'text', text });
const icon = (icon: string) => ({ type: 'icon', icon });
const term = (text: string) => ({ type: 'term', text });

describe('parseMarkup', () => {
	it('returns plain text as one text part', () => {
		expect(parseMarkup('Gain +1 survival.')).toEqual([text('Gain +1 survival.')]);
	});

	it('returns no parts for an empty text', () => {
		expect(parseMarkup('')).toEqual([]);
	});

	it('splits off terms in square brackets, value included', () => {
		expect(parseMarkup('This gains [Sharp] and [Devastating 2].')).toEqual([
			text('This gains '),
			term('Sharp'),
			text(' and '),
			term('Devastating 2'),
			text('.')
		]);
	});

	it('knows the icons in square brackets', () => {
		expect(parseMarkup('[AI][HL][D][P][MR][A][b][r][g][head]')).toEqual([
			icon('ai'),
			icon('hit-location'),
			icon('disorder'),
			icon('pattern'),
			icon('monster-resource'),
			icon('armor'),
			icon('blue'),
			icon('red'),
			icon('green'),
			icon('head')
		]);
	});

	it('knows the round and angle bracket symbols', () => {
		expect(parseMarkup('(a) Consume (m)<R>')).toEqual([
			icon('activation'),
			text(' Consume '),
			icon('movement'),
			icon('reflex')
		]);
	});

	it('keeps a number or a singel capital letter in brackets as text', () => {
		expect(parseMarkup('[Ballad] of Peace [3]: costs [X]')).toEqual([
			term('Ballad'),
			text(' of Peace '),
			text('[3]'),
			text(': costs '),
			text('[X]')
		]);
	});

	it('leaves no empty text parts at the start, the end or between markup', () => {
		expect(parseMarkup('[Sharp][Slow]')).toEqual([term('Sharp'), term('Slow')]);
	});

	it('leaves other round brackets alone', () => {
		expect(parseMarkup('(Track this with tokens.)')).toEqual([text('(Track this with tokens.)')]);
	});
});
