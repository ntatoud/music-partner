---
name: test-first
description: Decide what proof a change needs, which tests are worth keeping, and how to write them. Read before writing or reviewing a test.
---

# Test first

## The loop

1. Write one test for one behaviour, and see it fail for the right reason.
2. Write the least code that passes it.
3. Repeat. Refactor only when green.

A test you never saw fail may pass by accident.

## Which tests to keep

Every behaviour change needs proof: a test seen red then green, a command and its output, or a capture. Commit a test only when both hold:

- it catches a mistake that types, lint and the other tests miss;
- a user would meet the mistake on an ordinary path, or it risks data loss or a leak between users.

Extend a test that already covers the behaviour before you add another.

## What a good test does

- It goes through a public function or the screen, never through internals. A refactor must not break it.
- Its expected value comes from outside the code: a known answer or a worked example, never the same computation again.
- Its name states the behaviour: `advances when the right note is held`.

## Audio

- Test detection on real recordings, each next to its expected notes. Note who made it and that we may publish it.
- Report a score (notes found, missed, invented), so a change shows whether it helped.
- Never lower a threshold, or drop a recording, to make a change pass.
- Latency and the microphone of a phone need a real device. Say so in the PR when nobody tried one.
