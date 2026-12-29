# Agents

See active tasks, requests for input and usage limits for Claude Code, Codex and Antigravity.

An orange dot and **Waiting for User** take priority when a task needs attention. One waiting task shows its private title when available. Multiple waiting tasks show their count. After a response, the row follows the remaining work.

- Claude Code reports a waiting session through its status.
- Codex reports each thread's own state: working, or waiting for approval or input. A question that Codex asks while it goes on carries no such state, so the page also asks about each open thread's latest turn: the thread waits while that turn's last answer is a question and Codex has only slept and thought since. The plugin asks the Codex app server that is already running and never starts one. It keeps one connection to it for as long as the page shows or the Live Activity is on, and Codex says on that connection when a thread starts, ends or changes state, so a change shows as it happens. The plugin starts no turn and takes over no thread, and it names itself to Codex as a client that originates no requests, so that Codex's own requests keep the name of the app you use it from. Only top-level threads are counted.
- Antigravity reports waiting steps for each trajectory. A trajectory counts once even if several steps need attention.

Agents also start each other for one task, outside these lists. Such a run counts as working for as long as its process lives: `codex exec` and `codex review`, which the app server does not follow, and `agy --print`, which uses no shared server. `claude --print` needs nothing more, because Claude Code lists it as a session of its own. A tool that serves another program for a long time, such as `codex mcp-server` or `agy acp`, does not show when it works.

The plugin receives opaque references for matching and an array length for waiting steps. Questions, answers and step contents stay outside the plugin.

Click the row of a running tool to go to it: the terminal tab in Terminal or iTerm2, which macOS asks you to allow once, or else the app the tool runs in.

## Live Activity

With the island closed, an orange dot and **Waiting** stay beside the notch while a task needs you, and a green check and **Done** show for ten seconds when a task finishes. A task in the app or terminal tab you have in front shows neither, because you are already looking at it. Terminal and iTerm2 tell their tabs apart once you let NotchEngine control them, which macOS asks the first time you click a tool's row. Until then, and in other terminals, everything in the app in front counts as in front. Move the pointer to the notch to open the Agents page. With the island closed the host reads only activity, and only when a tool's folder changes, one of its processes quits, or Codex says that a thread changed. The open page and the Live Activity share that one look at each tool. Turn it off with **Live Activity when a task finishes or needs you** in the plugin's settings. It needs the activity permission of at least one tool.

## Settings

Open **Settings → Plugins → Agents → Settings**. Choose **Add Harness** to add a tool from the available list. Use the minus button to remove one, then save. The page follows the order you add tools in and shows up to three at a time. Initially it uses the tools approved during installation. An empty list stays empty after restart.

Expand a tool to choose a data folder or executable. Leave a field empty to keep automatic lookup. Choose the folder containing `sessions` for Claude Code, `app-server-control` for Codex, or `daemon` and `settings.json` for Antigravity. The Codex executable helps identify running processes. Codex activity comes from its app server, which Codex starts by itself (tested with Codex 0.180). Session logs are no longer read. While no app server is running, the row follows the process list.

Under **Display**, turn off **Show usage reset times** to hide reset labels. The [manifest](manifest.json) declares the list and display controls. The page receives the selected IDs and display preference. Paths stay on your Mac. Removing a tool stops reads and keeps its path settings. Adding it again uses only the permissions you still allow.

## Access

Review the selected permissions when installing. Open **Settings → Plugins → Agents → Permissions** to narrow the list later.

- **App activity** checks whether each selected tool is running and reads its own record of tasks: Claude Code's `sessions` folder, the control socket of the running Codex app server and Antigravity's local daemon. The host displays titles privately.
- **Local files** supply the active Antigravity model, which decides whose quota that row shows.
- **Saved sign-ins** let the host ask a provider for usage itself, so usage refreshes without the tool running: Codex at chatgpt.com with the sign-in in its `auth.json`, and Claude Code at api.anthropic.com with the sign-in in the login keychain. The host reads the Claude Code item with the system's `security` command, as Claude Code itself does, so macOS asks nothing: this permission is your consent. A sign-in is sent only to that one address and is never refreshed. A provider is asked when the page opens, at most every three minutes for Codex and every five for Claude Code, and the page shows the last reading meanwhile, also after a restart. When the Codex sign-in has expired, usage waits until Codex runs again.
- **Command-line tools** let the host query usage with `agy`, at most every five minutes, and with `claude` when the Claude sign-in gives no reading. Each tool manages its own login and network connection. Antigravity keeps a short-lived Google sign-in, so its usage always comes from `agy`.

## Implementation

[Input plans](inputs.json) declare process matches, relative filenames, JSON selectors, fixed commands with their environment, fixed control-socket requests with the messages that tell of a change, and fixed usage requests with a saved sign-in. The signed plan bundled with the app defines the permitted operations. Each [input module](inputs/) maps projected values to activity, usage windows and a private display reference. [The renderer](main.ts) builds the page and applies settings. [Translations](translations.json) ship with the plugin.

To support another harness, add a plan to `inputs.json`, export `render` from `inputs/<id>.ts` and cover it with fixtures. The SDK derives the menu, path controls and permission entries from the plan. Ship new privileged operations in the app’s reviewed signed bundle.

Run `npm test` from the plugins repository root to exercise the transform and page with synthetic data. Test fixtures contain no user content or login details.

[Plugin sources](../README.md)
