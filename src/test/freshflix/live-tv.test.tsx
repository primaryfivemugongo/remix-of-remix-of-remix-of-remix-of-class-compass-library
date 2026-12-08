import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LiveTvGuide } from '@/components/freshflix/LiveTvGuide';
import LiveTvPlayer from '@/components/freshflix/LiveTvPlayer';
import { defaultLiveTvChannel, featuredLiveTvChannels, filterLiveTvChannels, liveTvChannels, validateLiveTvSearch, type LiveTvSearch } from '@/lib/freshflix/live-tv';

const captured = vi.hoisted(() => ({ player: {} as Record<string, unknown> }));
vi.mock('@vidstack/react', () => ({
  MediaPlayer: (props: Record<string, unknown> & { children: ReactNode }) => { captured.player = props; return <div data-testid="live-player">{props.children}</div>; },
  MediaProvider: ({ children }: { children: ReactNode }) => children,
  isHLSProvider: () => true,
}));
vi.mock('@vidstack/react/player/layouts/default', () => ({ DefaultVideoLayout: () => null, defaultLayoutIcons: {} }));
vi.mock('@/components/freshflix/VideoLoader', () => ({ VideoLoader: () => null }));

function GuideHarness() {
  const [search, setSearch] = useState<LiveTvSearch>({});
  return <LiveTvGuide search={search} onSearchChange={setSearch} />;
}

describe('public live television catalog', () => {
  it('uses unique HTTPS streams and artwork for every selectable channel', () => {
    expect(liveTvChannels).toHaveLength(16);
    expect(new Set(liveTvChannels.map(channel => channel.id)).size).toBe(16);
    expect(liveTvChannels.every(channel => channel.streamUrl.startsWith('https://') && channel.streamUrl.includes('.m3u8'))).toBe(true);
    expect(liveTvChannels.every(channel => channel.logo.startsWith('https://'))).toBe(true);
    expect(liveTvChannels.filter(channel => ['kbs-tv', 'spark-tv', 'fort-tv'].includes(channel.id)).map(channel => channel.name)).toEqual(['KBS TV', 'Spark TV', 'FORT TV']);
  });
  it('marks only Ark TV and Bukedde TV 2 as scheduled rather than continuous', () => {
    expect(liveTvChannels.filter(channel => channel.schedule === 'scheduled').map(channel => channel.id)).toEqual(['bukedde-tv-2', 'ark-tv']);
  });
  it('keeps regional browsing and the homepage shelf regionally representative', () => {
    expect(filterLiveTvChannels('', 'Northern').map(channel => channel.id)).toEqual(['wan-luo-tv']);
    expect(filterLiveTvChannels('', 'Western').length).toBe(5);
    expect(new Set(featuredLiveTvChannels.map(channel => channel.region))).toEqual(new Set(['Central', 'Western', 'Northern']));
  });
  it('searches names, cities and languages and filters faith channels', () => {
    expect(filterLiveTvChannels('tv west').map(channel => channel.id)).toEqual(['tv-west']);
    expect(filterLiveTvChannels('gulu').map(channel => channel.id)).toEqual(['wan-luo-tv']);
    expect(filterLiveTvChannels('rutooro').map(channel => channel.id)).toEqual(['tooro-tv', 'krc-tv', 'fort-tv']);
    expect(filterLiveTvChannels('', '', 'Faith').every(channel => channel.category === 'Faith')).toBe(true);
    expect(filterLiveTvChannels('not-a-channel')).toEqual([]);
  });
  it('keeps all URL filter fields optional', () => {
    expect(validateLiveTvSearch({})).toEqual({});
    expect(validateLiveTvSearch({ channel: 'tv-west', region: 'Western', q: '', other: 'ignored' })).toEqual({ channel: 'tv-west', region: 'Western' });
  });
});

describe('live television playback', () => {
  afterEach(() => { vi.clearAllMocks(); vi.useRealTimers(); });
  it('configures the selected feed as live HLS without downloads', () => {
    render(<LiveTvPlayer channel={defaultLiveTvChannel} onError={vi.fn()} />);
    expect(captured.player['src']).toEqual({ src: defaultLiveTvChannel.streamUrl, type: 'application/x-mpegurl' });
    expect(captured.player['streamType']).toBe('live');
    expect(captured.player['autoPlay']).toBe(true);
    expect(captured.player['controls']).toBe(false);
  });
  it('reconnects once before reporting a fatal playback failure', () => {
    vi.useFakeTimers();
    const onError = vi.fn();
    render(<LiveTvPlayer channel={defaultLiveTvChannel} onError={onError} />);
    const fail = () => (captured.player['onError'] as () => void)();
    act(fail);
    expect(onError).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1000));
    act(fail);
    expect(onError).toHaveBeenCalledTimes(1);
    act(fail);
    expect(onError).toHaveBeenCalledTimes(1);
  });
  it('reconnects stalled playback after 30 seconds and eventually shows recovery', () => {
    vi.useFakeTimers();
    const onError = vi.fn();
    render(<LiveTvPlayer channel={defaultLiveTvChannel} onError={onError} />);
    act(() => vi.advanceTimersByTime(29999));
    expect(onError).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1001));
    expect(onError).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(30000));
    expect(onError).toHaveBeenCalledTimes(1);
  });
  it('cancels the stall deadline when video starts playing', () => {
    vi.useFakeTimers();
    const onError = vi.fn();
    render(<LiveTvPlayer channel={defaultLiveTvChannel} onError={onError} />);
    act(() => (captured.player['onPlaying'] as () => void)());
    act(() => vi.advanceTimersByTime(61000));
    expect(onError).not.toHaveBeenCalled();
  });
  it('does not mount a stream until the visitor presses Watch live', async () => {
    render(<GuideHarness />);
    expect(screen.queryByTestId('live-player')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Watch live' }));
    await waitFor(() => expect(screen.getByTestId('live-player')).toBeInTheDocument());
    expect(captured.player['src']).toEqual({ src: defaultLiveTvChannel.streamUrl, type: 'application/x-mpegurl' });
  });
  it('changes the selected channel through the same guide state', async () => {
    render(<GuideHarness />);
    fireEvent.click(screen.getByRole('button', { name: 'Select TV West' }));
    expect(screen.getByRole('button', { name: 'Select TV West' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Watch live' }));
    await waitFor(() => expect(captured.player['src']).toEqual({ src: 'https://stream.hydeinnovations.com/tvwest-flussonic/index.m3u8', type: 'application/x-mpegurl' }));
  });
});
