/** A new unique id. crypto.randomUUID is missing on a phone that opens the notebook over Wi-Fi, where the page is not https. */
export const newId = () => crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
