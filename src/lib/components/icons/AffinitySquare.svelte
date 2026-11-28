<script lang="ts">
	import type { AffinityColor } from '$lib/types';

	let { color }: { color: AffinityColor } = $props();
</script>

<span class="affinity-square" data-affinity={color}></span>

<style>
	/* Same colors as the squares in the affinity boxes */
	.affinity-square {
		display: inline-block;
		width: 0.8em;
		height: 0.8em;
		/* An empty box stands on the text line; this undoes the icon lift in CardText and
		   lets it reach a little below the line, like the round icons. */
		vertical-align: -0.15em;
	}
	.affinity-square[data-affinity='red'] {
		background-color: #b3352c;
	}
	.affinity-square[data-affinity='green'] {
		background-color: #3d7a3d;
	}
	.affinity-square[data-affinity='blue'] {
		background-color: #2f5e9e;
	}
</style>
