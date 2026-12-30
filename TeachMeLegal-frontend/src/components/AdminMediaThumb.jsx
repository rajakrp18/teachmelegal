"use client";
import { useState } from 'react';
import { IconBookOpen, IconGraduationCap, IconEye } from './Icons';

/**
 * Framed glossy publication thumbnail for Admin tables.
 * Displays actual cover PNG/JPG/WebP artwork with spine sheen and falls back
 * gracefully to a navy-gold vector emblem when no cover image is available.
 */
export default function AdminMediaThumb({
  src = '',
  title = 'Publication',
  variant = 'book',
  onClick = null,
}) {
  const [failed, setFailed] = useState(false);
  const cleanSrc = String(src || '').trim();
  const showImage = Boolean(cleanSrc) && !failed;
  const isBook = variant === 'book';

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick || undefined}
      className={`admin-media-thumb ${isBook ? 'is-book' : 'is-course'} ${onClick ? 'is-clickable' : ''}`}
      title={onClick ? `Preview "${title}" cover & material` : title}
      aria-label={onClick ? `Preview ${title}` : undefined}
    >
      {showImage ? (
        <img
          src={cleanSrc}
          alt={title}
          className="admin-media-thumb-img"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="admin-media-thumb-fallback">
          {isBook ? <IconBookOpen size={15} /> : <IconGraduationCap size={16} />}
        </span>
      )}

      {isBook && <span className="admin-media-spine-sheen" aria-hidden="true" />}

      {onClick && (
        <span className="admin-media-hover-lens" aria-hidden="true">
          <IconEye size={13} />
        </span>
      )}
    </Tag>
  );
}
