import type { MetadataRoute } from 'next'

/** Lets people add Youbility to their phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Youbility',
    short_name: 'Youbility',
    description: 'Discover what you’re capable of becoming.',
    start_url: '/',
    display: 'standalone',
    background_color: '#EEF5FE',
    theme_color: '#0B1733',
    icons: [
      { src: '/brand/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
