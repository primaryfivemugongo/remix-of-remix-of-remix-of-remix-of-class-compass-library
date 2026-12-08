import { lazy, Suspense, useEffect, useState } from 'react';
import { ExternalLink, Play, RadioTower, RotateCcw, Search } from 'lucide-react';
import { Button } from '@/components/freshflix/ui/button';
import { LiveTvArtwork, LiveTvChannelCard } from './LiveTvCard';
import { defaultLiveTvChannel, filterLiveTvChannels, getLiveTvChannel, liveTvCategories, liveTvChannels, liveTvRegions, type LiveTvSearch } from '@/lib/freshflix/live-tv';

const LiveTvPlayer = lazy(() => import('./LiveTvPlayer'));

function FilterChips({ label, options, value, onPick }: { label: string; options: readonly string[]; value: string; onPick: (value: string) => void }) {
  return (
    <div className="live-tv-chips" role="group" aria-label={label}>
      {['', ...options].map(option => <button key={option || 'all'} type="button" aria-pressed={value === option} onClick={() => onPick(option)}>{option || `All ${label.toLowerCase()}`}</button>)}
    </div>
  );
}

export function LiveTvGuide({ search, onSearchChange }: { search: LiveTvSearch; onSearchChange: (search: LiveTvSearch) => void }) {
  const selected = getLiveTvChannel(search.channel) ?? defaultLiveTvChannel;
  const [watching, setWatching] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const query = search.q ?? '';
  const region = search.region ?? '';
  const category = search.category ?? '';
  const channels = filterLiveTvChannels(query, region, category);

  useEffect(() => { setWatching(false); setFailed(false); setAttempt(0); }, [selected.id]);
  const update = (patch: LiveTvSearch) => onSearchChange({ ...search, ...patch });
  const selectChannel = (id: string) => {
    update({ channel: id });
    document.getElementById('live-tv-player')?.scrollIntoView?.({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  };
  const retry = () => { setFailed(false); setWatching(true); setAttempt(value => value + 1); };

  return (
    <div className="live-tv-page">
      <header className="live-tv-heading">
        <div>
          <p><RadioTower aria-hidden="true" />FreshFlix live television</p>
          <h1>Ugandan TV, live</h1>
          <span>News, local stories, entertainment and faith — all in one place.</span>
        </div>
        <strong>{liveTvChannels.length} channels</strong>
      </header>

      <section className="live-tv-watch" aria-labelledby="live-tv-selected-title">
        <div className="live-tv-stage" id="live-tv-player">
          {!watching ? (
            <div className="live-tv-poster">
              <LiveTvArtwork channel={selected} eager />
              <div className="live-tv-poster-copy">
                <p>{selected.schedule === 'scheduled' ? 'Scheduled broadcast' : 'Live broadcast'}</p>
                <h2>{selected.name}</h2>
                <span>{selected.city} · {selected.language}</span>
                <Button className="live-tv-watch-button" onClick={() => { setFailed(false); setWatching(true); }}><Play fill="currentColor" aria-hidden="true" />Watch live</Button>
              </div>
            </div>
          ) : failed ? (
            <div className="live-tv-error" role="alert">
              <RadioTower aria-hidden="true" />
              <h2>{selected.name} isn’t playing right now</h2>
              <p>The broadcaster may be off air or the stream may have changed. Try reconnecting, or choose another channel.</p>
              <Button className="live-tv-watch-button" onClick={retry}><RotateCcw aria-hidden="true" />Try again</Button>
            </div>
          ) : (
            <Suspense fallback={<div className="live-tv-loading" role="status">Loading the live player…</div>}>
              <LiveTvPlayer key={`${selected.id}-${attempt}`} channel={selected} onError={() => setFailed(true)} />
            </Suspense>
          )}
        </div>
        <div className="live-tv-selected">
          <div>
            <p><span aria-hidden="true" />{selected.schedule === 'scheduled' ? 'Scheduled live stream' : 'Continuous live stream'}</p>
            <h2 id="live-tv-selected-title">{selected.name}</h2>
            <span>{selected.region} Uganda · {selected.city} · {selected.language}</span>
          </div>
          {selected.website && <a href={selected.website} target="_blank" rel="noreferrer">Broadcaster website<ExternalLink aria-hidden="true" /></a>}
        </div>
      </section>

      <section className="live-tv-directory" aria-labelledby="live-tv-directory-title">
        <div className="live-tv-directory-heading">
          <div><p>Find your station</p><h2 id="live-tv-directory-title">Choose a channel</h2></div>
          <span>{channels.length} of {liveTvChannels.length}</span>
        </div>
        <label className="live-tv-search">
          <Search aria-hidden="true" />
          <input type="search" aria-label="Search TV channels" placeholder="Search channel, city or language" value={query} onChange={event => update({ q: event.target.value })} />
        </label>
        <FilterChips label="Regions" options={liveTvRegions} value={region} onPick={value => update({ region: value })} />
        <FilterChips label="Categories" options={liveTvCategories} value={category} onPick={value => update({ category: value })} />
        {channels.length ? <div className="live-tv-grid">{channels.map(channel => <LiveTvChannelCard key={channel.id} channel={channel} selected={selected.id === channel.id} onSelect={selectChannel} />)}</div> : <p className="live-tv-empty" role="status">No channels match your search.</p>}
      </section>
      <p className="live-tv-note">Live availability depends on each broadcaster. Scheduled channels may be off air between programmes.</p>
    </div>
  );
}
