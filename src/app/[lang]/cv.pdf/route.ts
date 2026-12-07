// Falso positivo de React Doctor: un route handler corre en el servidor (y este se
// genera en el build), así que react-pdf nunca viaja al navegador.
// react-doctor-disable-next-line react-doctor/prefer-dynamic-import
import { renderToBuffer } from '@react-pdf/renderer';
import { createElement } from 'react';
import { hasLocale, locales, type Locale } from '@/i18n/config';
import { CvDocument } from '@/lib/cv-document';

/** Un PDF por idioma: /es/cv.pdf y /en/cv.pdf. */
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/**
 * react-pdf lee la hora actual para la fecha de creación del documento;
 * cacheando el render, el PDF se genera una vez en el build.
 */
async function renderCv(lang: Locale) {
  'use cache';
  const element = createElement(CvDocument, { lang }) as Parameters<typeof renderToBuffer>[0];
  return new Uint8Array(await renderToBuffer(element));
}

export async function GET(_request: Request, { params }: RouteContext<'/[lang]/cv.pdf'>) {
  const { lang } = await params;
  if (!hasLocale(lang)) return new Response('Not found', { status: 404 });

  return new Response(await renderCv(lang), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="Wilder-Villarraga-CV-${lang}.pdf"`,
    },
  });
}
