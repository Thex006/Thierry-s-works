import { Bricolage_Grotesque, Fraunces, Manrope, DM_Serif_Display, Syne, Space_Grotesk, Instrument_Sans } from "next/font/google";

export const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--f-bricolage", display: "swap" });
export const fraunces = Fraunces({ subsets: ["latin"], variable: "--f-fraunces", display: "swap", style: ["normal"] });
export const manrope = Manrope({ subsets: ["latin"], variable: "--f-manrope", display: "swap" });
export const dmserif = DM_Serif_Display({ subsets: ["latin"], weight: "400", variable: "--f-dmserif", display: "swap" });
export const syne = Syne({ subsets: ["latin"], variable: "--f-syne", display: "swap" });
export const spacegrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--f-spacegrotesk", display: "swap" });
export const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--f-instrument", display: "swap" });

export const fontVars = [bricolage, fraunces, manrope, dmserif, syne, spacegrotesk, instrument].map((f) => f.variable).join(" ");
