import { Montserrat, Outfit } from 'next/font/google';

// The brand's two faces (brand/tokens.json): Montserrat for every word,
// with the Tajik letters (Ғ Қ Ҳ Ӣ Ӯ Ҷ), Outfit for figures only.
const words = Montserrat({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  variable: '--font-montserrat',
  display: 'swap',
});
const figures = Outfit({
  // Latin only: Cyrillic beside a figure must fall to Montserrat, not to Arial
  adjustFontFallback: false,
  subsets: ['latin'],
  weight: '800',
  variable: '--font-outfit',
  display: 'swap',
});

export const brandFonts = `${words.variable} ${figures.variable}`;
