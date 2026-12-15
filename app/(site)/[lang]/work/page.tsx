import { permanentRedirect } from 'next/navigation';
import { localePath } from '@/lib/i18n';
import { getDictionary } from '@/lib/i18n/server';

/*
 * There is no list of all works any more: the projects live in the row on the
 * home page. Old links and bookmarks land there.
 */
export default async function WorkPage() {
  const { lang } = await getDictionary();
  permanentRedirect(`${localePath(lang, '/')}#work`);
}
