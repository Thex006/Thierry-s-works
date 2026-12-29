export const TEL = "tel:+15014577391", NUM = "501-457-7391", BOX = "info@actionsignandneon.com";
export const MAP = "https://www.google.com/maps/search/?api=1&query=Action+Sign+%26+Neon+2700+John+Harden+Drive+Jacksonville+AR+72076";
export const mail = (subject: string, body = "") => `mailto:${BOX}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;
export const GAS: [string, string][] = [["Neon red", "#ff3a12"], ["Argon blue", "#2f7bff"], ["Green", "#1fe06a"], ["Gold", "#ffab2e"], ["Pink", "#ff5c96"], ["White", "#ffe9cf"]];
