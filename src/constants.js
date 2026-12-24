// Set VITE_SERVER_URI to the address of the backend before building the live site.
// The fallback only reaches a backend on your own computer, so passwords never go to an address we do not own.
export const SERVER_URI = import.meta.env.VITE_SERVER_URI || "http://localhost:3000"
