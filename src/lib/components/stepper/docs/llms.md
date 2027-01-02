# Stepper

> Part of fluentui-svelte. Read the global guide first (setup, rules and pitfalls): https://fluentui-svelte.dev/docs/llms.md, also shipped as node_modules/fluentui-svelte/skills/fluentui-svelte/SKILL.md

A Stepper lists the steps of a process with their numbers or icons, and shows which ones are completed, current, pending, or have a warning or an error.

- `Stepper`: the ordered list. It numbers the steps and sets how they look.
- `StepperContent`: one step, with its title, its subtitle and its content.

## Usage

```svelte
<script>
	import { Button, Stepper, StepperContent } from 'fluentui-svelte';

	let activeStep = $state(1);
</script>

<Stepper {activeStep} aria-label="Checkout">
	<StepperContent title="Cart">Check the items of your order.</StepperContent>
	<StepperContent title="Shipping">Choose where to send it.</StepperContent>
	<StepperContent title="Payment">Enter the details of your card.</StepperContent>
</Stepper>

<Button appearance="standard" disabled={activeStep === 0} onclick={() => activeStep--}>Back</Button>
<Button disabled={activeStep === 3} onclick={() => activeStep++}>{activeStep < 2 ? 'Next' : 'Finish'}</Button>
```

## Component API

- `StepperContent` must be a direct child of `Stepper`. The numbers follow the order of the DOM, also when steps are added or removed.
- `activeStep` starts at 0. The steps before it are completed, the ones after it are pending, and only the content of the current one shows. With the number of steps as its value, all of them are completed and no content shows.
- Without `activeStep`, every step shows its content and none has a status, which fits a list of instructions.
- `status` on a `StepperContent` replaces the status that `activeStep` gives it. Use `status="warning"` or `status="error"` for a step that needs attention: when it is the active step, its content still shows.
- `titlePosition` puts the titles next to the numbers (`inline`) or `below` them. The default is `below` in a row and `inline` in a column. Inline titles that do not fit in one row wrap to the next one.
- `titleAlign` aligns the titles and the content under them. The numbers follow the titles that are below them. In right-to-left pages, `left` and `right` are mirrored.
- `icon` replaces the number of a step, and also the mark of its status. `hideNumbers` on the `Stepper`, or `hideNumber` on one step, leaves an empty circle where there is no icon.
- `size` sets the size of the numbers, the titles and the lines. `lineWidth` replaces the thickness of the lines, in pixels: `1` in `small` and `medium`, `2` in `large`.
- The Stepper does not change `activeStep`: the buttons that move between steps are yours.
- The hidden content stays in the DOM, and its fields keep their values and are submitted with the form. A hidden `required` field that is empty blocks the submission: validate each step before moving on.
- Give the list an `aria-label`. The current step has `aria-current="step"`, and the completed, warning and error steps have an accessible text: translate `completedLabel`, `warningLabel` and `errorLabel`. The other icons are hidden from screen readers.

## Examples

### Appearance

```svelte
<script>
	import { Stepper, StepperContent } from 'fluentui-svelte';
</script>

<Stepper activeStep={1} appearance="standard" aria-label="Checkout">
	<StepperContent title="Cart" />
	<StepperContent title="Shipping" />
	<StepperContent title="Payment" />
</Stepper>
```

### Vertical instructions

```svelte
<script>
	import { Stepper, StepperContent } from 'fluentui-svelte';
</script>

<Stepper orientation="vertical" aria-label="Installation">
	<StepperContent title="Install the package">Add it to the project.</StepperContent>
	<StepperContent title="Import the styles">Load them in the root layout.</StepperContent>
	<StepperContent title="Use a component">Import it where you need it.</StepperContent>
</Stepper>
```

### Icons and subtitles in one line

```svelte
<script>
	import { Stepper, StepperContent } from 'fluentui-svelte';
	import CircleFilled from 'fluentui-icons-svelte/CircleFilled.svelte';
</script>

<Stepper activeStep={0} appearance="standard" titlePosition="inline" hideNumbers aria-label="Document">
	<StepperContent title="Draft" subtitle="12/17/2026" icon={CircleFilled} />
	<StepperContent title="Validated" />
	<StepperContent title="Sent" />
	<StepperContent title="Signed" />
</Stepper>
```

### Status of each step

```svelte
<script>
	import { Stepper, StepperContent } from 'fluentui-svelte';
</script>

<Stepper aria-label="Order">
	<StepperContent title="Ordered" status="completed">Monday, 9:41</StepperContent>
	<StepperContent title="Shipped" status="warning">Two days late</StepperContent>
	<StepperContent title="Customs" status="error">A document is missing</StepperContent>
	<StepperContent title="Delivered" status="pending" />
</Stepper>
```

## Component Props (Stepper)

<!-- DO NOT EDIT THIS SECTION (propsmith generated) -->
<!-- props:StepperProps -->

| Name                      | Type                                             | Default        | Description                                                                                                                 |
| ------------------------- | ------------------------------------------------ | -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `activeStep`              | `number`                                         |                | The index of the current step, starting at 0. The steps before it are completed, and only its content is shown.             |
| `appearance`              | `'accent'` &#124; `'standard'` &#124; `'subtle'` | `'accent'`     | The emphasis of the numbers and icons of the steps.                                                                         |
| `size`                    | `'small'` &#124; `'medium'` &#124; `'large'`     | `'medium'`     | The size of the numbers, the titles and the lines.                                                                          |
| `lineWidth`               | `number`                                         |                | The thickness in pixels of the lines between the steps. By default it follows the `size`.                                   |
| `orientation`             | `'horizontal'` &#124; `'vertical'`               | `'horizontal'` | The direction the steps are laid out in.                                                                                    |
| `titlePosition`           | `'inline'` &#124; `'below'`                      |                | Whether the titles are next to the numbers or below them. By default they are below in a row, and next to them in a column. |
| `titleAlign`              | `'left'` &#124; `'center'` &#124; `'right'`      | `'left'`       | How the titles and the content under them are aligned. The numbers follow the titles that are below them.                   |
| `hideNumbers`             | `boolean`                                        |                | Hides the number of every step.                                                                                             |
| `completedLabel`          | `string`                                         | `'Completed'`  | The accessible text of the icon of a completed step.                                                                        |
| `warningLabel`            | `string`                                         | `'Warning'`    | The accessible text of the icon of a step with a warning.                                                                   |
| `errorLabel`              | `string`                                         | `'Error'`      | The accessible text of the icon of a step with an error.                                                                    |
| `ref` _bindable_          | `HTMLOListElement` &#124; `null`                 |                | The DOM reference of the list element.                                                                                      |
| `children`                | `Snippet`                                        |                | The `StepperContent` of each step.                                                                                          |
| Element Attributes (`ol`) |                                                  |                |                                                                                                                             |

<!-- /props:StepperProps -->

## Component Props (StepperContent)

<!-- DO NOT EDIT THIS SECTION (propsmith generated) -->
<!-- props:StepperContentProps -->

| Name                               | Type                                                                                    | Default | Description                                                                                                                             |
| ---------------------------------- | --------------------------------------------------------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `title`                            | `string` &#124; `Snippet`                                                               |         | The title of the step.                                                                                                                  |
| `subtitle`                         | `string` &#124; `Snippet`                                                               |         | A short text under the title, such as a date.                                                                                           |
| `icon`                             | `Snippet` &#124; `Component`                                                            |         | The icon that replaces the number, whatever the status of the step.                                                                     |
| `hideNumber`                       | `boolean`                                                                               |         | Hides the number of the step. By default it follows the `hideNumbers` of the `Stepper`.                                                 |
| `status`                           | `'completed'` &#124; `'current'` &#124; `'pending'` &#124; `'warning'` &#124; `'error'` |         | Whether the step is completed, current, pending, or has a warning or an error. By default it follows the `activeStep` of the `Stepper`. |
| `ref` _bindable_                   | `HTMLLIElement` &#124; `null`                                                           |         | The DOM reference of the list item.                                                                                                     |
| `children`                         | `Snippet`                                                                               |         | The content of the step.                                                                                                                |
| `HTMLLiAttributes` without `title` |                                                                                         |         |                                                                                                                                         |

<!-- /props:StepperContentProps -->
