# AI Usage Log — Abde

This log documents my use of AI throughout the Racetrack project. Its purpose is to maintain transparency, accountability and reflect on how AI contributes to my development and learning process.

AI may assist in drafting log entries, but every entry is manually reviewed and corrected by me before committing. I take responsibility for the decisions, code and configurations I accept.

## Entry format

```markdown
## <number>. <title>

- **Asked:** What I asked AI to help with.
- **Kept:** Suggestions or solutions I accepted.
- **Changed/Rejected:** What I modified or decided not to use, and why.
```

---

## 1. Dependencies and npm Scripts

- **Asked:** Help understanding dependency types, npm scripts, npx and native Node.js features.
- **Kept:** Shared npm scripts, native environment file loading and watch mode.
- **Changed/Rejected:** Avoided unnecessary dependencies and redundant npx calls within scripts.

## 2. Vite+ Configuration

- **Asked:** Help configuring Oxfmt and Oxlint for a full-stack JavaScript project.
- **Kept:** Shared formatting rules and separate linting environments for browser and server code.
- **Changed/Rejected:** Kept Vite+ strictly for development tooling without introducing frontend bundling or type checking.

## 3. Git Hooks

- **Asked:** Help implementing and understanding Git hooks, staged changes and `core.hooksPath`.
- **Kept:** A shared, non-blocking pre-commit hook that reminds developers to update or review their AI logs.
- **Changed/Rejected:** Rejected a dedicated npm script for hook installation in favor of a documented one-time setup command.

## 4. GitHub Actions CI

- **Asked:** Suggestions for integrating code quality checks into CI.
- **Kept:** Running `npm ci` and `npm run check` through GitHub Actions.
- **Changed/Rejected:** Removed the push trigger to run CI only on pull requests targeting `main`, avoiding redundant checks.

## 5. Contribution Documentation

- **Asked:** Review and improvement of my contribution guidelines.
- **Kept:** Documentation of npm scripts, development tooling, Git hooks, CI and contribution conventions.
- **Changed/Rejected:** Kept the documentation focused on the current development workflow rather than unimplemented functionality.

## 6. HTTP Server and Socket.IO

- **Asked:** Help implementing the server architecture and understanding ES modules, exports, imports and Socket.IO.
- **Kept:** Separation of Express configuration.
- **Changed/Rejected:** Moved server initialization to separate responsibilities.

## 7. Frontend Foundation

- **Asked:** Help configuring static file serving, browser modules and shared Socket.IO initialization.
- **Kept:** Automatic directory routing using `index.html` and centralized socket configuration.
- **Changed/Rejected:** Rejected generating boilerplate for all seven interfaces.

## 8. Environment Configuration

- **Asked:** Help centralizing and validating environment variables and understanding JavaScript configuration syntax.
- **Kept:** Dedicated configuration module.
- **Changed/Rejected:** Kept race durations fixed in code rather than introducing unnecessary environment variables.

## 9. Foundation Documentation

- **Asked:** Help documenting interface development.
- **Kept:** Interface conventions and shared Socket.IO usage.
- **Changed/Rejected:** Limited documentation to the existing foundation rather than unimplemented functionality.
