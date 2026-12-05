import React, { useEffect, useState } from 'react';

const fallbackPoster = 'data:image/svg+xml;charset=UTF-8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="840" viewBox="0 0 480 840">' +
    '<defs><linearGradient id="g" x2="1" y2="1">' +
    '<stop stop-color="#003366"/><stop offset="1" stop-color="#245185"/>' +
    '</linearGradient></defs>' +
    '<rect width="480" height="840" fill="url(#g)"/>' +
    '<circle cx="240" cy="360" r="48" fill="white" fill-opacity=".16" stroke="white"/>' +
    '<path d="M228 337 L228 383 L265 360 Z" fill="white"/>' +
    '<text x="240" y="460" text-anchor="middle" font-family="Georgia" font-size="34" fill="white">NEISSR</text>' +
    '<text x="240" y="495" text-anchor="middle" font-family="Arial" font-size="16" fill="white">IN MOTION</text>' +
    '</svg>'
  );

function getPosterCandidates(src?: string): string[] {
  if (!src) return [];

  try {
    const url = new URL(src);

    if (
      url.hostname !== 'res.cloudinary.com' ||
      !url.pathname.includes('/video/upload/')
    ) return [];

    url.search = '';
    url.hash = '';

    const imagePath = url.pathname.replace(
      /\.(mp4|webm|mov|m4v|avi|mkv|ogv)$/i,
      '.jpg'
    );

    url.pathname = imagePath.endsWith('.jpg')
      ? imagePath
      : imagePath + '.jpg';

    const standard = url.toString();

    return [
      standard.replace(
        '/video/upload/',
        '/video/upload/so_auto,w_640,c_limit,q_auto/'
      ),
      standard.replace(
        '/video/upload/',
        '/video/upload/w_640,c_limit,q_auto/'
      ),
      standard
    ];
  } catch {
    return [];
  }
}

export default function VideoWithPoster(
  props: React.VideoHTMLAttributes<HTMLVideoElement>
) {
  const { src, poster, ...rest } = props;

  const [preview, setPreview] = useState({
    source: '',
    url: fallbackPoster
  });

  useEffect(() => {
    let cancelled = false;
    const candidates = poster
      ? [poster, ...getPosterCandidates(src)]
      : getPosterCandidates(src);

    const tryNext = (index: number) => {
      if (cancelled) return;

      if (index >= candidates.length) {
        setPreview({
          source: src || '',
          url: fallbackPoster
        });
        return;
      }

      const image = new Image();

      image.onload = () => {
        if (!cancelled) {
          setPreview({
            source: src || '',
            url: candidates[index]
          });
        }
      };

      image.onerror = () => tryNext(index + 1);
      image.src = candidates[index];
    };

    tryNext(0);

    return () => {
      cancelled = true;
    };
  }, [src, poster]);

  return (
    <video
      preload="metadata"
      {...rest}
      src={src}
      poster={
        preview.source === (src || '')
          ? preview.url
          : fallbackPoster
      }
    />
  );
}