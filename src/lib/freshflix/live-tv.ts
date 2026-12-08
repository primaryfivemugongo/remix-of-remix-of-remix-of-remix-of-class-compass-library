export const liveTvRegions = ['Central', 'Western', 'Northern'] as const;
export const liveTvCategories = ['General', 'Entertainment', 'Faith'] as const;

export type LiveTvRegion = (typeof liveTvRegions)[number];
export type LiveTvCategory = (typeof liveTvCategories)[number];

export interface LiveTvChannel {
  id: string;
  name: string;
  streamUrl: string;
  logo: string;
  website: string;
  region: LiveTvRegion;
  city: string;
  language: string;
  category: LiveTvCategory;
  schedule: 'continuous' | 'scheduled';
}

// Public broadcaster feeds listed by iptv-org. Every included playlist returned
// valid HLS with browser CORS access when checked on 2026-12-08. Availability can
// still change at the broadcaster, so the player always provides recovery UI.
export const liveTvChannels: LiveTvChannel[] = [
  { id: 'bukedde-tv-1', name: 'Bukedde TV 1', streamUrl: 'https://stream.hydeinnovations.com/bukedde1flussonic/index.m3u8', logo: 'https://i.imgur.com/HFq5QlJ.png', website: 'https://www.bukedde.co.ug/', region: 'Central', city: 'Kampala', language: 'Luganda', category: 'General', schedule: 'continuous' },
  { id: 'bukedde-tv-2', name: 'Bukedde TV 2', streamUrl: 'https://stream.hydeinnovations.com/bukedde2flussonic/index.m3u8', logo: 'https://i.imgur.com/ukwPZeY.png', website: 'https://www.bukedde.co.ug/', region: 'Central', city: 'Kampala', language: 'Luganda', category: 'General', schedule: 'scheduled' },
  { id: 'tv-west', name: 'TV West', streamUrl: 'https://stream.hydeinnovations.com/tvwest-flussonic/index.m3u8', logo: 'https://i.imgur.com/EiJzkIz.png', website: 'https://tvwest.co.ug/', region: 'Western', city: 'Mbarara', language: 'Runyankore & Rukiga', category: 'General', schedule: 'continuous' },
  { id: 'wan-luo-tv', name: 'Wan Luo TV', streamUrl: 'https://stream.hydeinnovations.com/luotv-flussonic/index.m3u8', logo: 'https://i.imgur.com/4PUUp3E.png', website: 'https://www.newvision.co.ug/tv/11', region: 'Northern', city: 'Gulu', language: 'Luo & English', category: 'General', schedule: 'continuous' },
  { id: 'tooro-tv', name: 'Tooro TV', streamUrl: 'https://media.hydeinnovations.com/Tooro_TV-srt/index.m3u8', logo: 'https://i.imgur.com/2bwPHgZ.png', website: 'https://toorotv.com/', region: 'Western', city: 'Fort Portal', language: 'Rutooro & English', category: 'General', schedule: 'continuous' },
  { id: 'tayari-west-tv', name: 'Tayari West TV', streamUrl: 'https://stream.hydeinnovations.com/tarari-west/index.m3u8', logo: 'https://i.imgur.com/tbnOtUZ.jpeg', website: '', region: 'Western', city: 'Mbarara', language: 'Runyankore & English', category: 'General', schedule: 'continuous' },
  { id: 'krc-tv', name: 'KRC TV', streamUrl: 'https://channels.ad-ug.com/live/ch03/index.m3u8', logo: 'https://i.imgur.com/8c9Uqks.jpeg', website: 'https://krcfm.com/', region: 'Western', city: 'Fort Portal', language: 'Rutooro & English', category: 'General', schedule: 'continuous' },
  { id: 'ktv', name: 'KTV', streamUrl: 'https://stream.kingdommediaug.com/ktv/video.m3u8', logo: 'https://i.imgur.com/IA8Srft.jpg', website: 'https://kingdommediaug.com/', region: 'Central', city: 'Kampala', language: 'Luganda & English', category: 'General', schedule: 'continuous' },
  { id: 'btv', name: 'BTV', streamUrl: 'https://streamfi-alphadgtl1.zettawiseroutes.com:8181/hls/stream.m3u8', logo: 'https://i.imgur.com/rcHZ1al.png', website: 'https://imc.ug/', region: 'Central', city: 'Kampala', language: 'Luganda & English', category: 'Entertainment', schedule: 'continuous' },
  { id: 'alpha-digital', name: 'Alpha Digital', streamUrl: 'https://streamfi-alphatvdgtl1.zettawiseroutes.com:8181/hls/stream.m3u8', logo: 'https://i.imgur.com/sLt242H.png', website: 'https://imc.ug/', region: 'Central', city: 'Kampala', language: 'English', category: 'Faith', schedule: 'continuous' },
  { id: 'dream-tv', name: 'Dream TV', streamUrl: 'https://streamfi-dreamtv1.zettawiseroutes.com:8181/hls/stream.m3u8', logo: 'https://i.imgur.com/XRUDhqQ.png', website: 'https://imc.ug/', region: 'Central', city: 'Kampala', language: 'Luganda & English', category: 'Faith', schedule: 'continuous' },
  { id: 'doxa-tv', name: 'Doxa TV', streamUrl: 'https://streamfi-alphadgtl1.zettawiseroutes.com:8181/hls/stream_hd720.m3u8', logo: 'https://i.imgur.com/Lo3PJPA.png', website: 'https://imc.ug/', region: 'Central', city: 'Kampala', language: 'English', category: 'Faith', schedule: 'continuous' },
  { id: 'ark-tv', name: 'Ark TV', streamUrl: 'https://stream.hydeinnovations.com/arktv-international/index.fmp4.m3u8', logo: 'https://i.imgur.com/yCHNZXD.png', website: 'https://www.holycityentebbe.org/', region: 'Central', city: 'Entebbe', language: 'Luganda & English', category: 'Faith', schedule: 'scheduled' },
];

const featuredIds = ['bukedde-tv-1', 'tv-west', 'wan-luo-tv', 'tooro-tv', 'dream-tv', 'ktv'];
export const featuredLiveTvChannels = featuredIds.flatMap(id => liveTvChannels.filter(channel => channel.id === id));
export const defaultLiveTvChannel = liveTvChannels[0]!;

export interface LiveTvSearch {
  q?: string;
  region?: string;
  category?: string;
  channel?: string;
}

export function validateLiveTvSearch(search: Record<string, unknown>): LiveTvSearch {
  const value = (key: keyof LiveTvSearch) => typeof search[key] === 'string' && search[key] ? { [key]: search[key] } : {};
  return { ...value('q'), ...value('region'), ...value('category'), ...value('channel') };
}

export function getLiveTvChannel(id?: string) {
  return id ? liveTvChannels.find(channel => channel.id === id) : undefined;
}

export function filterLiveTvChannels(query = '', region = '', category = '') {
  const needle = query.trim().toLowerCase();
  return liveTvChannels.filter(channel =>
    (!region || channel.region === region) &&
    (!category || channel.category === category) &&
    `${channel.name} ${channel.city} ${channel.region} ${channel.language} ${channel.category}`.toLowerCase().includes(needle),
  );
}
