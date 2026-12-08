'use client'
const KEY = 'yb-large-text'
export const getLargeText = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } }
export function applyLargeText(v: boolean) { document.documentElement.classList.toggle('yb-large', v) }
export function setLargeText(v: boolean) {
  try { v ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY) } catch { /* ignore */ }
  applyLargeText(v)
}
