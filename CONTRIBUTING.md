# Contributing

## Setup

1. Clone the repository.
2. Run `npm ci` to install dependencies from `package-lock.json`.
3. Run `git config --local core.hooksPath .githooks` to enable the shared Git hooks.

## npm Scripts

| Command          | Behavior                                                                    |
| ---------------- | --------------------------------------------------------------------------- |
| `npm start`      | Starts the application with a 10-minute race duration                       |
| `npm run dev`    | Starts the application with automatic restarts and a 1-minute race duration |
| `npm run format` | Formats project files                                                       |
| `npm run lint`   | Reports linting problems                                                    |
| `npm run check`  | Checks formatting and linting                                               |
| `npm run fix`    | Formats files and applies supported lint fixes                              |

## Development Tooling

Vite+ is used for development tooling:

- **Oxfmt:** Maintains consistent code formatting.
- **Oxlint:** Detects potential bugs and code quality issues.

The configuration is defined in `vite.config.js`.

Vite+ is installed locally as a development dependency. npm scripts automatically resolve executables from `node_modules/.bin`, so a global installation is not required.

Commands can also be executed directly using `npx vp [command]` or `npm exec -- vp [command]`.

## Git Workflow

- Create a dedicated branch for each feature, fix or task.
- Keep commits small, focused and logically grouped.
- Follow the Conventional Commits naming convention.
- Run `npm run check` before opening a pull request.
- Submit changes through a pull request targeting `main`.
- Review each other's changes before merging.

### Naming Conventions

| Prefix     | Purpose                 | Example commit                    |
| ---------- | ----------------------- | --------------------------------- |
| `feat`     | New functionality       | `feat: add race session`          |
| `fix`      | Bug fixes               | `fix: correct lap calculation`    |
| `refactor` | Code restructuring      | `refactor: simplify race state`   |
| `docs`     | Documentation           | `docs: update setup instructions` |
| `chore`    | Maintenance and tooling | `chore: configure Vite+`          |
| `test`     | Tests                   | `test: add race timer tests`      |
| `ci`       | Continuous integration  | `ci: configure quality checks`    |

## Git Hooks

The shared pre-commit hook is located in `.githooks/pre-commit`.

Git uses `.git/hooks/` by default, so the custom hook path must be configured once per clone using the command in the setup section.

The hook checks staged changes and reminds developers to update or review their AI logs. It does not block commits.

To manually test the hook with changes staged:

```bash
git hook run pre-commit
```

## Continuous Integration

GitHub Actions automatically runs code quality checks on pull requests targeting `main`.

The workflow is defined in `.github/workflows/ci.yml` and performs the following:

1. Checks out the repository.
2. Sets up Node.js.
3. Installs dependencies using `npm ci`.
4. Runs `npm run check`.

Resolve any failing checks before merging.

## AI Usage

Each developer maintains their own AI usage log:

- `AI_LOG_abde.md`
- `AI_LOG_ferdous.md`

Entries must document what was asked, what was accepted and what was changed or rejected, including the reasoning behind those decisions.

AI-generated entries must be manually reviewed and committed alongside the changes they describe.

Developers are responsible for understanding and verifying all AI-assisted contributions.

## Adding an Interface

Each interface is located in its own directory under `src/client/`.

```text
interface-name/
├── index.html
├── interface-name.js
└── interface-name.css
```

Express automatically serves interfaces at `/<interface-name>`. No additional HTTP route registration is required.

Use `src/client/next-race/` as a reference implementation.

### Shared Resources

- `src/client/shared/style.css` — shared styles.
- `src/client/shared/socket.js` — shared Socket.IO client configuration.
- `src/client/assets/` — shared static assets.

### Socket.IO

Include the Socket.IO client library in the HTML and import the shared socket instance in the interface's JavaScript module.

Automatic connections are disabled by default. Public interfaces can call `socket.connect()` immediately. Employee interfaces must obtain an access key before connecting.

All application data must be communicated through Socket.IO events rather than REST endpoints or polling.
