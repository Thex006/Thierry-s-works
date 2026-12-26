export const TEL = "020 7713 7358", MAIL = "computercentre61@googlemail.com", ring = `tel:+44${TEL.replace(/ /g, "").slice(1)}`;
export const MAP = "https://www.google.com/maps/search/?api=1&query=319-321+Gray%27s+Inn+Road+London+WC1X+8PX";

/** Open 8.30 to 22.30 every day, London time. */
export function now() {
  const [h, m] = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/London" }).format(new Date()).split(":").map(Number), t = h * 60 + m, open = t >= 510 && t < 1350;
  const left = 1350 - t, long = left > 59 ? `${Math.floor(left / 60)} h ${left % 60} min` : `${left} min`;
  return { open, text: open ? `Open now, for another ${long}` : t < 510 ? "Closed, opens at 8.30 this morning" : "Closed, opens at 8.30 tomorrow" };
}

export const DEVICES = ["Laptop", "PC", "Hard drive or USB stick"] as const;
export type Device = (typeof DEVICES)[number];
type Fault = { name: string; on: Device[]; first: string; then: string; price: string; small: string };
export const FAULTS: Fault[] = [
  { name: "Cracked or dim screen", on: ["Laptop"], first: "Close the lid gently and keep it closed. Don’t press on the crack.", then: "A brand new panel goes in, with a 12 month warranty. In the shop, or at your place, usually within 48 hours.", price: "Ask for a price", small: "One price with everything in it. They promise to beat any like for like quote." },
  { name: "Something was spilled on it", on: ["Laptop", "PC", "Hard drive or USB stick"], first: "Pull the plug, hold the power button until it’s off, and leave it off. Don’t put it on a charger to test it.", then: "An engineer opens it, finds what still works, and gets your files off first.", price: "From £39.99", small: "To recover files. The first quote is free." },
  { name: "It won’t start", on: ["Laptop", "PC"], first: "Try another charger or socket once. If it clicks or smells hot, stop there.", then: "They find the broken part. Most laptop parts for Toshiba, Sony, IBM, Compaq and HP are kept in stock.", price: "Ask for a price", small: "Tell them the make and model and they can say more on the phone." },
  { name: "Slow, or full of pop-ups", on: ["Laptop", "PC"], first: "Turn the wifi off, and don’t log in to your bank until it’s clean.", then: "The virus comes off, your files stay on, and it gets protection for next time.", price: "£39.99", small: "In the shop. £45 if they come to your home." },
  { name: "My files are gone", on: ["Laptop", "PC", "Hard drive or USB stick"], first: "Stop using it now. Every new file can write over an old one.", then: "Deleted files, wiped drives, and drives the computer can’t see. Windows, Apple and Linux.", price: "From £39.99", small: "The first quote is free." },
  { name: "It clicks, or doesn’t spin", on: ["Hard drive or USB stick"], first: "Unplug it and don’t try again. Each try can scratch the disc.", then: "The drive is repaired just far enough to read it, and your files are copied to a healthy one.", price: "From £39.99", small: "The first quote is free." },
  { name: "I want a backup", on: ["Laptop", "PC", "Hard drive or USB stick"], first: "Good idea. Nothing is broken yet.", then: "Everything is copied while the drive still works, so a bad day costs you nothing.", price: "£80 to £120", small: "For drives without a fault." },
  { name: "It’s just old", on: ["Laptop", "PC"], first: "Don’t throw it away yet.", then: "More memory or a new drive often gives it years. If not, they sell refurbished ones and recycle yours.", price: "Ask for a price", small: "Bring it in and they’ll tell you if it’s worth it." },
];
