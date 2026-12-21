# Agents

See active tasks, requests for input and usage limits for Claude Code, Codex and Antigravity.

An orange dot and **Waiting for User** take priority when a task needs attention. One waiting task shows its private title when available. Multiple waiting tasks show their count. After a response, the row follows the remaining work.

- Claude Code reports a waiting session through its status.
- Codex pairs explicit input and permission requests with their results in the latest task. It considers the last 32 matching records and keeps the existing ten-minute log freshness limit. Prompts absent from the log cannot be detected.
- Antigravity reports waiting steps for each trajectory. A trajectory counts once even if several steps need attention.

Activity and the corresponding file permission are both required. The plugin receives opaque references for matching and an array length for waiting steps. Questions, answers and step contents stay outside the plugin.

## Settings

Open **Settings → Plugins → Agents → Settings**. Choose **Add Harness** to add a tool from the available list. Use the minus button to remove one, then save. The page follows the order you add tools in and shows up to three at a time. Initially it uses the tools approved during installation. An empty list stays empty after restart.

Expand a tool to choose a data folder or executable. Leave a field empty to keep automatic lookup. Choose the folder containing `sessions` for Claude Code and Codex, or the folder containing `daemon` and `settings.json` for Antigravity. The Codex executable helps identify running processes. Codex usage always comes from logs.

Under **Display**, turn off **Show usage reset times** to hide reset labels. The [manifest](manifest.json) declares the list and display controls. The page receives the selected IDs and display preference. Paths stay on your Mac. Removing a tool stops reads and keeps its path settings. Adding it again uses only the permissions you still allow.

## Access

Review the selected permissions when installing. Open **Settings → Plugins → Agents → Permissions** to narrow the list later.

- **App activity** checks the selected tools. The host displays titles privately.
- **Local files** supply session metadata, Codex limits and the active Antigravity model. Raw logs stay on your Mac.
- **Command-line tools** let the host query usage with `claude` and `agy`. Each tool manages its own login and network connection.

## Implementation

[Input plans](inputs.json) declare process matches, relative filenames, JSON selectors and fixed commands. The signed plan bundled with the app defines the permitted operations. Each [input module](inputs/) maps projected values to activity, usage windows and a private display reference. [The renderer](main.ts) builds the page and applies settings. [Translations](translations.json) ship with the plugin.

To support another harness, add a plan to `inputs.json`, export `render` from `inputs/<id>.ts` and cover it with fixtures. The SDK derives the menu, path controls and permission entries from the plan. Ship new privileged operations in the app’s reviewed signed bundle.

Run `npm test` from the plugins repository root to exercise the transform and page with synthetic data. Test fixtures contain no user content or login details.

[All plugins](../README.md)
