# Development Guidelines

## Scope and changes
- Complete tasks as quickly and efficiently as possible.
- Avoid exploring the entire codebase when only a specific component or section needs modification.
- Identify the relevant component(s) and make targeted changes without unnecessary refactoring.
- Make only the necessary changes to achieve the task.
- Preserve existing functionality, layouts, animations, styling conventions, and effects unless explicitly instructed otherwise.

## Generated files and testing
- Do not generate `.mjs` files, test files, or automated test cases; testing is done manually by the user.
- Keep `npm run build` and `npm run lint` fast: avoid unnecessary compilation, repetitive checks, or time-consuming processes.

## Verification
- Run `npm run lint` and `npm run build` to verify changes when required.
- Do not commit changes unless explicitly requested.

## Assets
- Reuse existing assets; do not download or generate new images.
- Inspect available assets before choosing an image for a given subject.
