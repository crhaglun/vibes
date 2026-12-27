<script lang="ts">
  /** 0, 1 or null, see Cell */
  export let value;
  export let given = false;
  export let mistake = false;
  export let solved = false;
</script>

<span class="tile" class:zero={value === 0} class:one={value === 1} class:given class:mistake class:solved>
  {value ?? ''}
</span>

<style>
  .tile {
    --ink: #2d3748;
    --mistake: #c53030;
    aspect-ratio: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px solid rgba(128, 128, 128, 0.35);
    border-radius: 8px;
    color: var(--text-primary);
    line-height: 1;
  }

  @media (prefers-color-scheme: dark) {
    .tile {
      --mistake: #ff8080;
    }
  }

  .zero {
    border-color: #e79bbd;
  }

  .one {
    border-color: #7fbfdc;
  }

  /* Givens are filled, the player's own answers are outlined */
  .given {
    color: var(--ink);
    font-weight: 700;
  }

  .given.zero {
    background: var(--pastel-pink);
  }

  .given.one {
    background: var(--pastel-blue);
  }

  .mistake {
    border-color: var(--mistake);
    border-style: dashed;
  }

  .solved:not(.given) {
    background: var(--pastel-mint);
    color: var(--ink);
  }
</style>
