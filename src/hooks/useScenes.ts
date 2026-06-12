import { useCallback, useSyncExternalStore } from 'react'
import * as store from '../lib/sceneStore'
import type { Scene } from '../types/scene'

let listeners = new Set<() => void>()
let cachedSnapshot: Scene[] | null = null

function getSnapshot(): Scene[] {
  if (!cachedSnapshot) {
    cachedSnapshot = store.getAllScenes()
  }
  return cachedSnapshot
}

function invalidateSnapshot() {
  cachedSnapshot = null
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function notify() {
  invalidateSnapshot()
  listeners.forEach((l) => l())
}

export function useScenes(): Scene[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function useSceneActions() {
  const refresh = useCallback(() => notify(), [])

  return {
    refresh,
    upsert: (scene: Scene) => {
      store.upsertCustomScene(scene)
      notify()
    },
    remove: (id: string) => {
      const ok = store.deleteCustomScene(id)
      if (ok) notify()
      return ok
    },
  }
}
