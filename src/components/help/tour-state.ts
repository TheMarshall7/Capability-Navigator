'use client'
const KEY = 'yb-tours-seen'
const read = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
export const hasSeenTour = (id: string) => read().includes(id)
export const markTourSeen = (id: string) => { try { localStorage.setItem(KEY, JSON.stringify(Array.from(new Set([...read(), id])))) } catch { /* ignore */ } }
export const resetAllTours = () => { try { localStorage.removeItem(KEY); Object.keys(localStorage).filter(k => k.startsWith('yb-guide:')).forEach(k => localStorage.removeItem(k)) } catch { /* ignore */ } }
export const toursDisabled = () => { try { return localStorage.getItem('yb-tours-off') === '1' } catch { return false } }
export const setToursDisabled = (v: boolean) => { try { v ? localStorage.setItem('yb-tours-off', '1') : localStorage.removeItem('yb-tours-off') } catch { /* ignore */ } }
