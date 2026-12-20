import type { Render } from "@notchengine/plugin-sdk"
import type { Readings } from "./types"
import { agentRow } from "./row"

export const render: Render<string, Readings> = ({ sources, settings }) => {
  const selected = settings?.harnesses
  const rows = []
  if (Array.isArray(selected)) {
    for (const id of selected) {
      const source = sources.find(item => item.id === id)
      if (source) rows.push(agentRow(source, settings?.["show-reset-times"] !== false))
    }
  }
  return {rows, empty: Array.isArray(selected) && selected.length ? "No available agents" : "Add a harness in plugin settings"}
}
