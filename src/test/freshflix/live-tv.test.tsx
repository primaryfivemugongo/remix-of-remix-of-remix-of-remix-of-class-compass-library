import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LiveTvGuide } from '@/components/freshflix/LiveTvGuide';
import LiveTvPlayer from '@/components/freshflix/LiveTvPlayer';
import { featuredLiveTvChannels, filterLiveTvChannels, liveTvChannels, validateLiveTvSearch, type LiveTvSearch } from '@/lib/freshflix/live-tv';

const captured = vi.hoisted(() => ({ player: {} as Record<string, unknown> }));
vi.mock('@vidstack/react', () => ({
  MediaPlayer: (props: Record<string, unknown> & { children: ReactNode }) => { captured.player = props; return <div data-testid="live-player">{props.children}</div>; },
  MediaProvider: ({ children }: { children: ReactNode }) => children,
  isVideoProvider: () => true,
}));
vi.mock('@vidstack/react/player/layouts/default', () => ({ DefaultVideoLayout: () => null, defaultLayoutIcons: {} }));
vi.mock('@/components/freshflix/VideoLoader', () => ({ VideoLoader: () => null }));

function GuideHarness() {
  const [search, setSearch] = useState<LiveTvSearch>({});
  return <LiveTvGuide search={search} onSearchChange={setSearch} />;
}

describe('public live television catalog', () => {
  it('uses unique HTTPS streams and artwork for every selectable channel', () => {
    expect(liveTvChannels).toHaveLength(13);
    expect(new Set(liveTvChannels.map(channel => channel.id)).size).toBe(13);
    expect(liveTvChannels.every(channel => channel.streamUrl.startsWith('https://') && channel.streamUrl.includes('.m3u8'))).toBe(true);
    expect(liveTvChannels.every(channel => channel.logo.startsWith('https://'))).toBe(true);
    expect(liveTvChannels.some(channel => channel.id === 'kbs-tv')).toBe(false);
  });
  it('marks only Ark TV and Bukedde TV 2 as scheduled rather than continuous', () => {
    expect(liveTvChannels.filter(channel => channel.schedule === 'scheduled').map(channel => channel.id)).toEqual(['bukedde-tv-2', 'ark-tv']);
  });
  it('keeps regional browsing and the homepage shelf regionally representative', () => {
    expect(filterLiveTvChannels('', 'Northern').map(channel => channel.id)).toEqual(['wan-luo-tv']);
    expect(filterLiveTvChannels('', 'Western').length).toBe(4);
    expect(new Set(featuredLiveTvChannels.map(channel => channel.region))).toEqual(new Set(['Central', 'Western', 'Northern']));
  });
  it('searches names, cities and languages and filters faith channels', () => {
    expect(filterLiveTvChannels('tv west').map(channel => channel.id)).toEqual(['tv-west']);
    expect(filterLiveTvChannels('gulu').map(channel => channel.id)).toEqual(['wan-luo-tv']);
    expect(filterLiveTvChannels('rutooro').map(channel => channel.id)).toEqual(['tooro-tv', 'krc-tv']);
    expect(filterLiveTvChannels('', '', 'Faith').every(channel => channel.category === 'Faith')).toBe(true);
    expect(filterLiveTvChannels('not-a-channel')).toEqual([]);
  });
  it('keeps all URL filter fields optional', () => {
    expect(validateLiveTvSearch({})).toEqual({});
    expect(validateLiveTvSearch({ channel: 'tv-west', region: 'Western', q: '', other: 'ignored' })).toEqual({ channel: 'tv-west', region: 'Western' });
  });
});

describe('live television playback', () => {
  afterEach(() => vi.clearAllMocks());
  it('configures the selected feed as live HLS without downloads', () => {
    render(<LiveTvPlayer channel={liveTvChannels[0]!} onError={vi.fn()} />);
    expect(captured.player['src']).toEqual({ src: liveTvChannels[0]!.streamUrl, type: 'application/x-mpegurl' });
    expect(captured.player['streamType']).toBe('live');
    expect(captured.player['autoPlay']).toBe(true);
    expect(captured.player['controls']).toBe(false);
  });
  it('does not mount a stream until the visitor presses Watch live', async () => {
    render(<GuideHarness />);
    expect(screen.queryByTestId('live-player')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Watch live' }));
    await waitFor(() => expect(screen.getByTestId('live-player')).toBeInTheDocument());
    expect(captured.player['src']).toEqual({ src: liveTvChannels[0]!.streamUrl, type: 'application/x-mpegurl' });
  });
  it('changes the selected channel through the same guide state', async () => {
    render(<GuideHarness />);
    fireEvent.click(screen.getByRole('button', { name: 'Select TV West' }));
    expect(screen.getByRole('button', { name: 'Select TV West' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Watch live' }));
    await waitFor(() => expect(captured.player['src']).toEqual({ src: 'https://stream.hydeinnovations.com/tvwest-flussonic/index.m3u8', type: 'application/x-mpegurl' }));
  });
});
