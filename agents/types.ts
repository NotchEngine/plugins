export interface Window {
  hours: number
  used: number
  resetsAt?: number
}

export interface Readings {
  activity?: {running: boolean, count: number, waiting?: number}
  windows?: Window[]
  pending?: boolean
}
