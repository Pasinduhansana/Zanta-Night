# Development Guidelines

## Scope and changes
- Execute tasks as quickly as possible. Do not explore the entire codebase unnecessarily; only inspect relevant pages, components, styles, and shared elements.
- The Landing page and Lineup page are completed. Treat them as the primary design references.
- Do not modify the Landing page, Lineup page, or Admin panel.
- Avoid unnecessary refactoring. Make targeted changes only.
- Preserve existing functionality, layouts, animations, styling conventions, and effects unless explicitly instructed otherwise.
- Make only the necessary changes to achieve the task.

## Generated files and testing
- Do not generate `.mjs` files, test files, or automated test cases; testing is done manually by the user.
- Avoid unnecessary builds, linting, repetitive compilations, or lengthy processes. Keep development execution fast.

## Verification
- Run `npm run lint` and `npm run build` to verify changes when required; avoid unnecessary repeats.
- Do not commit changes unless explicitly requested.

## Assets
- Reuse existing assets; do not download or generate new images.
- Inspect available assets before choosing an image for a given subject.
