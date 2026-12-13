import type { Metadata } from 'next';
import HomePageClient from '@/components/public/HomePageClient';
import { createPublicMetadata } from '@/capabilities/site/publicMetadata';
import { artistJsonLd, websiteJsonLd } from '@/capabilities/site/structuredData';
import { SITE_DESCRIPTION } from '@/constants/site';
import JsonLd from '@/components/public/JsonLd';
import { getHomeProjection, getRequestLocale, type HomeProjection } from '@/capabilities/content/publicContent.server';
import { SITE_ARTIST_INFO } from '@/capabilities/content/siteContent';

export async function generateMetadata(): Promise<Metadata> {
  return createPublicMetadata({
    title: 'STANN LUMO',
    description: SITE_DESCRIPTION,
    path: '/',
  });
}

/**
 * The intro, heading and structured data are code, not D1: a failed preview read drops only the previews,
 * so the page searchers land on never comes back as an empty error screen.
 */
async function homePreviews(): Promise<HomeProjection['previews'] | undefined> {
  try {
    return (await getHomeProjection(await getRequestLocale())).previews;
  } catch (error) {
    console.error('Home previews could not be loaded', error);
    return undefined;
  }
}

export default async function HomePage() {
  const previews = await homePreviews();

  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={artistJsonLd()} />
      <HomePageClient previews={previews} artistInfo={SITE_ARTIST_INFO} />
    </>
  );
}
