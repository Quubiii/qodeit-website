# QodeIT

<!--- to do --->

## Project Status

**In active development — foundation stage.**

## Vision

QodeIT aims to be connected with a letter Q which will happen to be an ASCII-based entity that will steer the whole website.

## Technology Stack

### Core

- React
- TypeScript
- Vite
- Canvas 2D (planned initial rendering backend)
- CSS Custom Properties
- CSS Modules

### Development Tooling

- Oxlint - static code analysis
- Oxfmt - code formatting
- EditorConfig - consistent editor configuration
- Vite DevTools - development diagnostics
- Git - version control
- npm - dependency management
- Stylelint - stylesheet quality and convention enforcement
- GitHub Actions - continuous integration

## Getting Started

### Prerequisites

- Node.js 24 LTS (>=25.15.0, see `.nvmrc`)
- npm
- Git

### Installation

```bash
npm ci
```

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
npm run preview
```

## Available Scripts

| Command                | Description                                 |
| ---------------------- | ------------------------------------------- |
| `npm run dev`          | Start the development server                |
| `npm run build`        | Create a production build                   |
| `npm run preview`      | Preview the production build                |
| `npm run lint`         | Analyze source code                         |
| `npm run lint:fix`     | Automatically fix supported lint violations |
| `npm run format`       | Format project files                        |
| `npm run format:check` | Check formatting                            |
| `npm run typecheck`    | Validate TypeScript types                   |
| `npm run check`        | Run all configured static quality checks    |
| `npm run lint:css`     | Analyze CSS stylesheets                     |
| `npm run lint:css:fix` | Automatically fix supported CSS violations  |

### Naming Conventions

<!--- yes, I like camelCase xd --->

| Entity                | Convention                 | Example               |
| --------------------- | -------------------------- | --------------------- |
| Variables             | camelCase                  | `particleCount`       |
| Functions             | camelCase                  | `calculateVelocity()` |
| Shared constants      | UPPER_SNAKE_CASE           | `MAX_PARTICLE_COUNT`  |
| React components      | PascalCase                 | `AsciiCanvas`         |
| Classes               | PascalCase                 | `AsciiEngine`         |
| Interfaces            | PascalCase                 | `EngineConfig`        |
| Types                 | PascalCase                 | `ParticleState`       |
| Custom hooks          | camelCase with use prefix  | `useAsciiEngine()`    |
| Boolean values        | Descriptive boolean prefix | `isRunning`           |
| Event handlers        | handle prefix              | `handleResize()`      |
| Callback props        | on prefix                  | `onComplete`          |
| CSS custom properties | kebab-case                 | `--color-background`  |
| CSS Module classes    | camelCase                  | `logoContainer`       |
| CSS keyframe names    | kebab-case                 | `logo-pulse`          |

### File Naming

| File type        | Convention            | Example                   |
| ---------------- | --------------------- | ------------------------- |
| React components | PascalCase.tsx        | `AsciiCanvas.tsx`         |
| Component styles | PascalCase.module.css | `AsciiCanvas.module.css`  |
| Classes          | PascalCase.ts         | `AsciiEngine.ts`          |
| Hooks            | camelCase.ts          | `useAnimationFrame.ts`    |
| Utilities        | camelCase.ts          | `normalizeVector.ts`      |
| Configuration    | feature.config.ts     | `engine.config.ts`        |
| Shared types     | feature.types.ts      | `engine.types.ts`         |
| Unit tests       | filename.test.ts      | `normalizeVector.test.ts` |
| E2E tests        | feature.spec.ts       | `navigation.spec.ts`      |

### Formatting

Formatting is managed by Oxfmt.

- 2-space indentation
- Single quotes in JavaScript and TypeScript
- Semicolons
- Trailing commas where supported
- Preferred line width of 100 characters
- LF line endings
- UTF-8 encoding

## Styling and Design System

QodeIT uses a centralized design token system.

### Token Hierarchy

1. **Primitive tokens** - raw visual values.
2. **Semantic tokens** - values describing visual purpose.
3. **Component tokens** - component-specific visual decisions.

### Styling Rules

- Use CSS custom properties for shared visual values.
- Avoid hardcoded colors in components.
- Use consistent typography and spacing scales.
- Use semantic tokens instead of direct palette references where possible.
- Manage visual layering through defined z-index tokens.
- Use CSS Modules for component-specific styles.
- Keep global styles limited to resets, typography, and application-wide defaults.
- Avoid unnecessary use of `!important`.
- Prefer responsive layouts over device-specific workarounds.
- Use modern native CSS without preprocessors.
- Define raw palette colors in `src/styles/tokens.css`.
- Limit CSS nesting to two levels.
- Document intentional exceptions to lint rules.

## Architecture Guidelines

The application interface and rendering engine should remain independent.

### React Layer

Responsible for:

- Application structure
- Navigation
- Semantic HTML
- UI components
- Application state
- User interactions

### Rendering Engine

Planned responsibilities:

- ASCII particle simulation
- Rendering
- Animation loops
- Shape formation
- Motion calculations
- Visual effects
- Resource management

The rendering engine must not depend on React's rendering cycle.

### Animation Guidelines

- Avoid React state updates on every animation frame.
- Use time-based motion calculations.
- Keep simulation and rendering responsibilities separate.
- Clean up animation frames, observers, and event listeners.
- Support high-DPI displays.
- Adapt rendering complexity to device capabilities.
- Respect reduced-motion preferences.
- Measure performance before introducing optimizations.

## Accessibility

- Use semantic HTML.
- Support keyboard navigation.
- Preserve visible focus indicators.
- Maintain sufficient color contrast.
- Provide accessible names for interactive elements.
- Keep essential content available independently of visual effects.
- Respect `prefers-reduced-motion`.
- Ensure decorative Canvas elements do not interfere with assistive technologies.

## Git Workflow

The `main` branch represents the stable state of the project.

### Branch Naming

| Prefix      | Purpose                  | Example                    |
| ----------- | ------------------------ | -------------------------- |
| `feat/`     | New functionality        | `feat/ascii-engine`        |
| `fix/`      | Bug fixes                | `fix/canvas-resize`        |
| `refactor/` | Internal restructuring   | `refactor/particle-system` |
| `perf/`     | Performance improvements | `perf/glyph-rendering`     |
| `docs/`     | Documentation            | `docs/engine-architecture` |
| `chore/`    | Project maintenance      | `chore/update-tooling`     |
| `test/`     | Testing                  | `test/particle-physics`    |
| `ci/`       | Continuous integration   | `ci/quality-checks`        |

### Commit Convention

QodeIT follows Conventional Commits.

```text
type(scope): description
```

The scope is optional but recommended for changes affecting a specific module.

| Type       | Purpose                                     |
| ---------- | ------------------------------------------- |
| `feat`     | New functionality                           |
| `fix`      | Bug fixes                                   |
| `refactor` | Code restructuring without behavior changes |
| `perf`     | Performance improvements                    |
| `style`    | Formatting-only changes                     |
| `docs`     | Documentation changes                       |
| `test`     | Adding or updating tests                    |
| `chore`    | General maintenance                         |
| `build`    | Build system or dependency changes          |
| `ci`       | Continuous integration changes              |
| `revert`   | Reverting previous changes                  |

Examples:

```text
chore: establish project foundation
docs: define development conventions
feat(engine): implement canvas renderer
feat(engine): add particle simulation
feat(ui): implement animated navigation
fix(engine): resolve canvas scaling issue
perf(engine): optimize glyph rendering
refactor(engine): separate simulation and rendering
test(engine): cover vector calculations
```

### Commit Rules

- Write commit messages in English.
- Use the imperative mood.
- Keep commit subjects concise.
- Do not end commit subjects with a period.
- Group logically related changes.
- Avoid mixing unrelated changes in a single commit.
- Review staged changes before committing.
- Do not commit generated files, secrets, or local environment configuration.

## Quality Gates

Before committing changes, run:

```bash
npm run check
npm run build
git diff --cached --check
```

All configured checks should pass before changes are merged into `main`.

Automated testing and CI will be introduced as the project grows.

### Continuous Integration

GitHub Actions automatically validates pull requests targeting `main` and pushes to `main`.

The workflow performs:

- Clean dependency installation using `npm ci`.
- Static quality checks using `npm run check`.
- Production build verification using `npm run build`.

The Node.js version is defined in `.nvmrc`.

All CI checks must pass before merging changes into `main`.

## Security

- Never commit credentials, private API keys, or access tokens.
- Keep local environment files outside version control.
- Use `.env.example` for non-sensitive configuration examples when needed.
- Treat all client-side environment variables as publicly accessible.
- Commit the dependency lockfile.
- Review new dependencies before adding them.

## Development Roadmap

- [ ] Project foundation and development standards
- [ ] Rendering engine foundation
- [ ] ASCII particle system
- [ ] Shape sampling and formation
- [ ] Q visual identity
- [ ] Pseudo-3D projection
- [ ] Motion and trail system
- [ ] Intro animation sequence
- [ ] Interactive navigation
- [ ] Page transitions
- [ ] Portfolio content
- [ ] Automated testing
- [ ] Performance optimization
- [ ] Accessibility audit
- [ ] Production deployment

## License

License to be determined.
