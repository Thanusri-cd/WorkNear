import { workers } from '../data/workers'

export function fetchNearbyWorkers() {
  // Simulate API delay
  return new Promise((resolve) => setTimeout(() => resolve(workers), 600))
}
