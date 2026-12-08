import { useEffect, useRef, useState } from 'react';
import { isVideoProvider, MediaPlayer, MediaProvider } from '@vidstack/react';
import { DefaultVideoLayout, defaultLayoutIcons } from '@vidstack/react/player/layouts/default';
import type { LiveTvChannel } from '@/lib/freshflix/live-tv';
import { VideoLoader } from './VideoLoader';

export default function LiveTvPlayer({ channel, onError }: { channel: LiveTvChannel; onError: () => void }) {
  const [loading, setLoading] = useState(true);
  const failed = useRef(false);
  const errorCallback = useRef(onError);
  useEffect(() => { errorCallback.current = onError; }, [onError]);
  useEffect(() => { failed.current = false; setLoading(true); }, [channel.id]);

  const handleError = () => {
    setLoading(false);
    if (failed.current) return;
    failed.current = true;
    errorCallback.current();
  };

  return (
    <MediaPlayer
      className="freshflix-player live-tv-player relative h-full w-full"
      title={`${channel.name} live`}
      src={{ src: channel.streamUrl, type: 'application/x-mpegurl' }}
      viewType="video"
      streamType="live"
      autoPlay
      playsInline
      controls={false}
      load="eager"
      preload="auto"
      posterLoad="custom"
      onPlaying={() => setLoading(false)}
      onCanPlay={() => setLoading(false)}
      onWaiting={() => setLoading(true)}
      onAutoPlayFail={() => setLoading(false)}
      onPause={() => setLoading(false)}
      onError={handleError}
    >
      <MediaProvider />
      <VideoLoader loading={loading} />
      <DefaultVideoLayout
        colorScheme="dark"
        icons={defaultLayoutIcons}
        smallLayoutWhen={({ width, height }) => width < 768 || height < 380}
        slots={{ downloadButton: null, bufferingIndicator: null }}
      />
    </MediaPlayer>
  );
}
