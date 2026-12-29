import type { Page, Render, Source } from "@notchengine/plugin-sdk"
import type { Readings } from "./types"
import { agentRow } from "./row"

type Agent = Source<string, Readings>

const tasks = (agent?: Agent) => (agent?.activity?.count ?? 0) + (agent?.activity?.waiting ?? 0)
const runs = (agent?: Agent) => agent?.activity?.runs ?? 0
// A Live Activity is for what the user isn't looking at: tasks away from the tab or app in front.
const away = (agent?: Agent) => tasks(agent) - (agent?.activity?.front ?? 0)
const waitingAway = (agent: Agent) => (agent.activity?.waiting ?? 0) - (agent.activity?.frontWaiting ?? 0)

// Fewer tasks than a moment ago means one has finished, unless the tool was closed
// with a task under way. A run that is its own process finishes by quitting. Fewer
// away from the front as well means it was not the one in front that finished.
function finished(agent: Agent, before?: Agent) {
  return tasks(agent) < tasks(before) && away(agent) < away(before) &&
    (agent.activity?.running === true || runs(agent) < runs(before))
}

export const render: Render<string, Readings> = ({ sources, previous, settings }) => {
  const selected = settings?.harnesses
  const agents: Agent[] = []
  if (Array.isArray(selected)) {
    for (const id of selected) {
      const source = sources.find(item => item.id === id)
      if (source) agents.push(source)
    }
  }
  const page: Page = {
    rows: agents.map(agent => agentRow(agent, settings?.["show-reset-times"] !== false)),
    empty: Array.isArray(selected) && selected.length ? "No available agents" : "Add a harness in plugin settings"
  }
  if (settings?.["live-activity"] === false) return page

  // A task that waits stays beside the notch until it is answered or brought in front.
  const waiting = agents.filter(agent => waitingAway(agent) > 0)
  const first = waiting[0]
  if (first) {
    const count = waiting.reduce((sum, agent) => sum + waitingAway(agent), 0)
    page.activity = { id: "waiting", indicator: "waiting", leading: first.name, trailing: count > 1 ? "Waiting · " + count : "Waiting" }
  }
  const done = previous && agents.find(agent => finished(agent, previous.find(before => before.id === agent.id)))
  if (done) {
    page.notice = { id: "done-" + done.id, indicator: "done", leading: done.name, trailing: "Done", duration: 10 }
  }
  return page
}
