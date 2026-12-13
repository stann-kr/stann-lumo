import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SITE_ARTIST_INFO } from '@/capabilities/content/siteContent';
import HomePage from './page';

const mocks = vi.hoisted(() => ({ projection: vi.fn(), client: vi.fn((props: unknown) => { void props; return <h1>STANN LUMO</h1>; }) }));
vi.mock('@/capabilities/content/publicContent.server', () => ({
  getHomeProjection: mocks.projection,
  getRequestLocale: async () => 'en',
}));
vi.mock('@/components/public/HomePageClient', () => ({ default: mocks.client }));

const previews = { tracks: [], events: [], pastEvents: [], photos: [], platforms: ['Instagram'] };

describe('home page', () => {
  beforeEach(() => {
    mocks.projection.mockReset();
    mocks.client.mockClear();
  });

  it('passes the previews it read to the page', async () => {
    mocks.projection.mockResolvedValue({ previews, artistInfo: SITE_ARTIST_INFO });
    render(await HomePage());
    expect(mocks.client.mock.calls[0][0]).toEqual({ previews, artistInfo: SITE_ARTIST_INFO });
  });

  it('keeps the heading and structured data when the previews cannot be read', async () => {
    const logged = vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.projection.mockRejectedValue(new Error('test-only database failure'));

    const { container } = render(await HomePage());

    expect(mocks.client.mock.calls[0][0]).toEqual({ previews: undefined, artistInfo: SITE_ARTIST_INFO });
    const types = [...container.querySelectorAll('script[type="application/ld+json"]')].map((node) => JSON.parse(node.textContent ?? '{}')['@type']);
    expect(types).toEqual(['WebSite', 'MusicGroup']);
    expect(container.querySelector('h1')?.textContent).toBe('STANN LUMO');
    expect(logged).toHaveBeenCalled();
    logged.mockRestore();
  });
});
