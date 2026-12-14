const paths = {
  arrow: 'M5 19 19 5M6 5h13v13',
  up: 'M12 20V4m-7 7 7-7 7 7',
  next: 'm9 5 7 7-7 7',
  prev: 'm15 5-7 7 7 7',
  down: 'm5 9 7 7 7-7',
  cite: 'M9 3H7a2.5 2.5 0 0 0-2.5 2.5V9a3 3 0 0 1-3 3 3 3 0 0 1 3 3v3.5A2.5 2.5 0 0 0 7 21h2M15 3h2a2.5 2.5 0 0 1 2.5 2.5V9a3 3 0 0 0 3 3 3 3 0 0 0-3 3v3.5A2.5 2.5 0 0 1 17 21h-2',
  university: 'm2 8 10-5 10 5v1H2zM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20',
  close: 'M5 5l14 14M19 5 5 19',
  paper: 'M5.5 1.5H13V7a2 2 0 0 0 2 2h5.5v11a2.5 2.5 0 0 1-2.5 2.5H5.5A2.5 2.5 0 0 1 3 20V4a2.5 2.5 0 0 1 2.5-2.5ZM15 2l5 5h-5zM7 11.5v2h9.5v-2zm0 4.5v2h7v-2z',
  video: 'M5.5 3.5h13A4.5 4.5 0 0 1 23 8v8a4.5 4.5 0 0 1-4.5 4.5h-13A4.5 4.5 0 0 1 1 16V8a4.5 4.5 0 0 1 4.5-4.5ZM9.5 7.6v8.8L17 12z',
  copy: 'M9 9h11v12H9zM5 15H3V3h11v2',
  play: 'M6.8 4.3c0-.9.8-1.2 1.5-.8l12 7.7c.6.4.6 1.2 0 1.6l-12 7.7c-.7.4-1.5.1-1.5-.8z',
  pause: 'M6 4h4v16H6zM14 4h4v16h-4z',
  replay: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  check: 'm4 12 5 5L20 6',
}

export function Icon({ name }: { name: keyof typeof paths }) {
  const solid = name === 'play' || name === 'pause' || name === 'paper' || name === 'video'

  return <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth={solid ? 0 : 1.8}
    fill={solid ? 'currentColor' : 'none'} strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]} fillRule="evenodd" />
  </svg>
}
