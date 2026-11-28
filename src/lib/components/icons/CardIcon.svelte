<script lang="ts">
	/** A card badge with a label: AI, hit location, disorder, monster resource. */
	let { label }: { label: string } = $props();
</script>

<span class="card-icon" aria-hidden="true">{label}</span>

<style>
	/* text instead of an SVG, so the label stays readable at the small card text size */
	.card-icon {
		display: inline-block;
		padding: 0.05em 0.25em;
		border-radius: 0.2em;
		background-color: black;
		color: white;
		font-size: 0.8em;
		font-weight: 700;
		line-height: 1.1;
	}
</style>
