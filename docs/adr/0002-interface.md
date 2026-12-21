# 2. Interface

Status: accepted, 2026-12-21

## Context

The interface prototype needs accessible buttons and sliders that work with a finger, a mouse and a keyboard.

## Decision

- **Components**: shadcn, on its UI SDK base. shadcn copies the source of each component into `src/components/ui`, where we can change it.
- **Theme**: the neutral shadcn theme, unchanged for now. It follows the light or dark mode of the device and uses its font.
- **Our components**: in the folder of their module, `src/modules/<module>`.

## Rejected

- **Native elements styled by hand**: every state and size would be ours to design.
- **The Geist font and the `shadcn` package as a dependency**: not needed so far.

## Consequences

- UI SDK is in beta and may still change its API: pin its exact version. Base UI is the stable fallback, as shadcn offers nearly the same code for it.
- The default sizes are small for a finger (32 px buttons). Enlarge them before the screen where people play.
