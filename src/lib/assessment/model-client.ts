'use client'
import { useEffect, useState } from 'react'
import { applyModel } from './model'
import type { ModelState } from './learning'

let pending: Promise<ModelState | null> | null = null
let loaded: ModelState | null = null

/** Fetches the shared learned model once per page load and applies it. Returns it (null until loaded or when none). */
export function useModel(): ModelState | null {
  const [m, setM] = useState<ModelState | null>(loaded)
  useEffect(() => {
    if (loaded) return
    pending ??= fetch('/api/model').then(r => (r.ok ? r.json() : null)).then(j => (j?.model ?? null) as ModelState | null).catch(() => null)
    let live = true
    pending.then(model => { loaded = model; applyModel(model); if (live) setM(model) })
    return () => { live = false }
  }, [])
  return m
}
