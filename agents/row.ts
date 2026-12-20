import type { Row, Source } from "@notchengine/plugin-sdk"
import type { Readings } from "./types"
import { meter } from "./meter"

export function agentRow({ id, name, activity, windows, pending }: Source<string, Readings>, showResetTimes: boolean): Row {
  const row: Row = { id, title: name }
  if (activity) {
    const { count, running } = activity
    row.indicator = count ? "active" : running ? "idle" : "off"
    row.detail = count > 1 ? "Working · " + count : count ? "Working" : running ? "Idle" : "Not Running"
    if (count === 1) row.titleSlot = id
  }
  if (windows?.length) row.meters = windows.slice(0, 2).map(window => meter(window, showResetTimes))
  else if (windows) row.note = "No Usage Data"
  else if (pending) row.loadingMeters = true
  return row
}
