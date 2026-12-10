/** A colour at reduced opacity. Works for hex and theme-variable colours alike (unlike appending "33" to a hex). */
export const alpha = (color: string, a: number) => `color-mix(in srgb, ${color} ${Math.round(a * 100)}%, transparent)`
