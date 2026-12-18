'use client';

import React, { useState } from 'react';
import Image, { type ImageProps } from 'next/image';

interface SmartImageProps extends Omit<ImageProps, 'src' | 'alt'> {
  src: string;
  alt: string;
  fallbackSrc?: string;
}

export default function SmartImage({
  src,
  alt,
  fallbackSrc,
  onError,
  ...props
}: SmartImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolvedSrc = failedSrc === src && fallbackSrc ? fallbackSrc : src;

  return (
    <Image
      {...props}
      src={resolvedSrc}
      alt={alt}
      unoptimized
      onError={(event) => {
        if (fallbackSrc && failedSrc !== src) {
          setFailedSrc(src);
        }
        onError?.(event);
      }}
    />
  );
}
