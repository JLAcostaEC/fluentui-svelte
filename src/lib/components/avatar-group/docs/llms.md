# AvatarGroup

> Part of fluentui-svelte. Read the global guide first (setup, rules and pitfalls): https://fluentui-svelte.dev/docs/llms.md, also shipped as node_modules/fluentui-svelte/skills/fluentui-svelte/SKILL.md

An AvatarGroup shows a group of people as avatars. It shows up to `max` avatars and collapses the rest into a `+N` button.

## Usage

```svelte
<script>
	import { AvatarGroup } from 'fluentui-svelte';

	const team = [{ name: 'Ana Ruiz' }, { name: 'Max Mustermann' }, { name: 'Kim Lee' }, { name: 'Jo Park' }];
</script>

<AvatarGroup items={team} max={3} aria-label="Project team" />
```

## Component API

- `items` takes the props of each `Avatar` (`name`, `image`, `color`, `badge`...). `size` applies to all of them; in the `pie` layout it is the size of the whole pie.
- Give the group an `aria-label`: it renders a `role="group"`.
- The `+N` button shows a tooltip on hover: the hidden names, or `View more people` past three (`overflowTooltip`). A click opens the list of hidden people. `overflowLabel` is its accessible name. Translate both for other languages.

## Examples

### Layout

`stack` overlaps the avatars and cuts each one around the next. `spread` separates them with a gap. `pie` splits one circle between up to three avatars; the rest go to the `+N` button.

```svelte
<AvatarGroup items={team} max={4} layout="spread" aria-label="Project team" />
<AvatarGroup items={team} size={48} layout="pie" aria-label="Project team" />
```

### Avatar details

The `avatar` snippet renders each visible avatar. Spread `props` on the `Avatar` and wrap it, for example in a button with a `Tooltip`.

```svelte
<AvatarGroup items={team} max={4} aria-label="Project team">
	{#snippet avatar({ props })}
		<Tooltip withArrow content={props.name}>
			{#snippet children(tooltipProps, attach)}
				<button class="avatar-button" {...tooltipProps} {@attach attach}>
					<Avatar {...props} />
				</button>
			{/snippet}
		</Tooltip>
	{/snippet}
</AvatarGroup>
```

## Component Props

<!-- DO NOT EDIT THIS SECTION (propsmith generated) -->
<!-- props:AvatarGroupProps -->

| Name              | Type                                       | Default                                                                | Description                                                                                               |
| ----------------- | ------------------------------------------ | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `items`           | `AvatarProps[]`                            |                                                                        | The avatars of the group, in display order. Give each one a `name`.                                       |
| `max`             | `number`                                   | `items.length`                                                         | The most avatars shown. The rest collapse into one `+N` item. The `pie` layout shows 3 at most.           |
| `size`            | `number`                                   | `32`                                                                   | Size of the avatars in pixels. In the `pie` layout, the size of the whole pie.                            |
| `layout`          | `'stack'` &#124; `'spread'` &#124; `'pie'` | `'stack'`                                                              | How the avatars are laid out.                                                                             |
| `overflowLabel`   | `(names: string[]) => string`              | `` (names) => `${names.length} more people` ``                         | The accessible name of the `+N` button. It receives the names of the hidden avatars.                      |
| `overflowTooltip` | `(names: string[]) => string`              | `(names) => names.length <= 3 ? names.join(', ') : 'View more people'` | The text of the tooltip shown when hovering the `+N` button. It receives the names of the hidden avatars. |
| `avatar`          | `Snippet`                                  |                                                                        | Renders each visible avatar, to wrap it in a `Tooltip` for example. Spread `props` on the `Avatar`.       |
| `ref` _bindable_  | `HTMLDivElement` &#124; `null`             |                                                                        | The DOM reference of the group element.                                                                   |
| HTML Attributes   |                                            |                                                                        |                                                                                                           |

<!-- /props:AvatarGroupProps -->
