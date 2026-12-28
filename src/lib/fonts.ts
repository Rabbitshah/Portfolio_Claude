// Fonts of the exploded boards. Import this only from the routes that show a board, so next/font
// does not load them anywhere else.
import {
  IBM_Plex_Mono,
  Instrument_Sans,
  Instrument_Serif,
} from "next/font/google";

const sans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-xb-sans",
  display: "swap",
});

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  variable: "--font-xb-serif",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-xb-mono",
  display: "swap",
});

export const explodedFontClasses = `${sans.variable} ${serif.variable} ${mono.variable}`;
