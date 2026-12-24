# 2. Interface

Status: accepted, 2026-12-21. Theme and font amended, 2026-12-24.

## Context

The interface prototype needs accessible buttons and sliders that work with a finger, a mouse and a keyboard.

## Decision

- **Components**: shadcn, on its UI SDK base. shadcn copies the source of each component into `src/components/ui`, where we can change it.
- **Theme**: the neutral shadcn theme. It follows the light or dark mode of the device. We change its values where text falls under a contrast of 4.5:1, or a focus ring or a meaningful shape under 3:1.
- **Musical colours**: blue for the note to play now, green for right, red for wrong. Each has its own token and one meaning. The interface around them stays neutral.
- **Font**: Atkinson Hyperlegible Next, in a file we host. It keeps similar letters apart, for text read at one metre with a guitar in hand.
- **Our components**: in the folder of their module, `src/modules/<module>`.

## Rejected

- **Native elements styled by hand**: every state and size would be ours to design.
- **The `shadcn` package as a dependency**: not needed so far.
- **The font of the device**: nothing to load, but a different look on each device, and not made for reading from afar.
- **Figtree and Bricolage Grotesque**: as light to load for the first, warmer for the second, but neither is made for legibility.

## Consequences

- UI SDK is in beta and may still change its API: pin its exact version. Base UI is the stable fallback, as shadcn offers nearly the same code for it.
- The font adds about 19 kB to the first load, and about 110 ms on a slow phone. It has no ♯ and no ♭: the device draws them with another font.
- The default sizes are small for a finger (32 px buttons). Enlarge them before the screen where people play.
