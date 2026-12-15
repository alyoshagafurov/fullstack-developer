import { Roboto_Condensed } from 'next/font/google';

// The site's headline face: condensed, with every Tajik letter (Ғ Қ Ҳ Ӣ Ӯ Ҷ).
export const display = Roboto_Condensed({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  variable: '--font-hero',
  display: 'swap',
});
