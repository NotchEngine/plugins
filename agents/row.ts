import type { Row, Source } from "@notchengine/plugin-sdk"
import type { Readings } from "./types"
import { meter } from "./meter"

export function agentRow({ id, name, activity, windows, pending }: Source<string, Readings>, showResetTimes: boolean): Row {
  const row: Row = { id, title: name }
  if (activity) {
    const { count, waiting = 0, running } = activity
    if (waiting > 0) {
      row.indicator = "waiting"
      row.detail = waiting > 1 ? "Waiting for User · " + waiting : "Waiting for User"
    } else {
      row.indicator = count ? "active" : running ? "idle" : "off"
      row.detail = count > 1 ? "Working · " + count : count ? "Working" : running ? "Idle" : "Not Running"
    }
    if ((waiting || count) === 1) row.titleSlot = id
    // A click goes to the app or terminal tab where the tool runs.
    if (running) row.activate = id
  }
  if (windows?.length) row.meters = windows.slice(0, 2).map(window => meter(window, showResetTimes))
  else if (windows) row.note = "No Usage Data"
  else if (pending) row.loadingMeters = true
  return row
}
