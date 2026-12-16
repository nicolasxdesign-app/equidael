// Route link to Google Maps for an address. A plain link, never an embedded map (see CLAUDE.md).
export function directions(address: { street: string; postalCode: string; city: string }) {
  const destination = `${address.street}, ${address.postalCode} ${address.city}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
