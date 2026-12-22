# AvatarGroup

> Part of fluentui-svelte. Read the global guide first (setup, rules and pitfalls): https://fluentui-svelte.dev/docs/llms.md, also shipped as node_modules/fluentui-svelte/skills/fluentui-svelte/SKILL.md

An AvatarGroup shows a group of people as avatars. It shows up to `max` avatars and collapses the rest into one `+N` item, named after the hidden people.

## Usage

```svelte
<script>
	import { AvatarGroup } from 'fluentui-svelte';

	const team = [{ name: 'Ana Ruiz' }, { name: 'Max Mustermann' }, { name: 'Kim Lee' }, { name: 'Jo Park' }];
</script>

<AvatarGroup items={team} max={3} aria-label="Project team" />
```

## Component API

- `items` takes the props of each `Avatar` (`name`, `image`, `color`, `badge`...). `size` applies to all of them.
- Give the group an `aria-label`: it renders a `role="group"`.
- `overflowLabel` names the `+N` item; translate it for other languages.

## Examples

### Layout

`stack` overlaps the avatars, `spread` separates them with a gap. Stacked avatars are separated by a ring in `--fs-avatar-group-ring`, which defaults to the page background: set it to the color of the surface behind the group.

```svelte
<AvatarGroup items={team} layout="spread" aria-label="Project team" />
<AvatarGroup items={team} style="--fs-avatar-group-ring: var(--fs-card-background-default)" aria-label="Project team" />
```

### Max

```svelte
<AvatarGroup items={team} max={2} aria-label="Project team" />
```

## Component Props

<!-- DO NOT EDIT THIS SECTION (propsmith generated) -->
<!-- props:AvatarGroupProps -->

| Name             | Type                           | Default                                                      | Description                                                                        |
| ---------------- | ------------------------------ | ------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| `items`          | `AvatarProps[]`                |                                                              | The avatars of the group, in display order. Give each one a `name`.                |
| `max`            | `number`                       | `items.length`                                               | The most avatars shown. The rest collapse into one `+N` item.                      |
| `size`           | `number`                       | `32`                                                         | Size of every avatar in pixels.                                                    |
| `layout`         | `'stack'` &#124; `'spread'`    | `'stack'`                                                    | How the avatars sit next to each other.                                            |
| `overflowLabel`  | `(names: string[]) => string`  | `` (names) => `${names.length} more: ${names.join(', ')}` `` | The accessible name of the `+N` item. It receives the names of the hidden avatars. |
| `ref` _bindable_ | `HTMLDivElement` &#124; `null` |                                                              | The DOM reference of the group element.                                            |
| HTML Attributes  |                                |                                                              |                                                                                    |

<!-- /props:AvatarGroupProps -->
