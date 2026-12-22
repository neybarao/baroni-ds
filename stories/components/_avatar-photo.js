// Inline SVG "photo" so the story needs no network.
export const PHOTO =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#2f6f73"/><circle cx="32" cy="26" r="12" fill="#f2d7b6"/><path d="M10 64c2-14 11-22 22-22s20 8 22 22z" fill="#f2d7b6"/></svg>',
  );
