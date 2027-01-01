"use client";
import React, { useState } from 'react';
import { IconPlay, IconEye } from './Icons';
import './YouTubeLectures.css';

const YOUTUBE_VIDEOS = [
  {
    id: 'rxJYGzzhY7I',
    title: 'Charter of 1600 | Establishment of East India Company & Legal History',
    duration: '25 min',
    views: '85K',
    fallbackThumb: '/books/question-bank-constitutional-history.png',
  },
  {
    id: 'hy5ji_1vu2M',
    title: 'Sir Henry Maine & Historical School of Jurisprudence',
    duration: '35 min',
    views: '120K',
    fallbackThumb: '/books/jurisprudence-notes.jpg',
  },
  {
    id: 'czGgMUU0ukM',
    title: 'Analytical School of Jurisprudence | Austin, Bentham, Hart & Kelsen',
    duration: '46 min',
    views: '92K',
    fallbackThumb: '/books/revision-jurisprudence.jpeg',
  },
  {
    id: 'dapZlSgL_S4',
    title: 'John Austin & Command Theory of Law | Complete Revision',
    duration: '1 hr 14 min',
    views: '150K',
    fallbackThumb: '/books/question-bank-jurisprudence.png',
  },
  {
    id: 'VMcdDDPwhoo',
    title: 'Immanuel Kant | Philosophical School of Jurisprudence & Justice',
    duration: '52 min',
    views: '78K',
    fallbackThumb: '/books/indian-legal-constitutional-history.png',
  },
  {
    id: 'MLCFRb16bo8',
    title: 'Max Weber | Sociological School of Jurisprudence | Law & Authority',
    duration: '41 min',
    views: '65K',
    fallbackThumb: '/books/environmental-law-in-india.png',
  },
];

const PLAYLIST_ID = 'PLiMMBEhj4gTH4_z0pXwEBv3jEzO1k_2er';

const YouTubeLectures = () => {
  const [activeVideo, setActiveVideo] = useState(null);

  const handleThumbFallback = (imgEl, fallbackSrc) => {
    if (!imgEl || imgEl.dataset.fallbackApplied === 'true') return;
    imgEl.dataset.fallbackApplied = 'true';
    imgEl.src = fallbackSrc;
  };

  return (
    <section className="yt-section">
      <div className="container">
        <div className="yt-header">
          <div>
            <span className="yt-eyebrow">OPEN VIDEO LECTURES · YOUTUBE</span>
            <h2 className="yt-title">Free Law Lectures &amp; Case Breakdowns</h2>
            <p className="yt-subtitle">
              Watch Advocate Prashant Jha unpack Jurisprudence, Constitutional developments, and university exam topics step by step.
            </p>
          </div>
          <a
            href={`https://www.youtube.com/playlist?list=${PLAYLIST_ID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="yt-playlist-link"
          >
            <IconPlay size={12} />
            <span>Open Complete Playlist</span>
          </a>
        </div>

        {/* Inline Embedded Video Player */}
        {activeVideo && (
          <div className="yt-player-wrapper">
            <iframe
              src={`https://www.youtube.com/embed/${activeVideo}?autoplay=1`}
              title="YouTube video player"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="yt-player"
            />
            <button
              type="button"
              className="yt-close-btn"
              onClick={() => setActiveVideo(null)}
            >
              ✕ Close Video
            </button>
          </div>
        )}

        {/* Flattened Thumbnail Grid sitting cleanly on section background */}
        <div className="yt-grid">
          {YOUTUBE_VIDEOS.map((video) => (
            <div
              key={video.id}
              className="yt-item"
              role="button"
              tabIndex={0}
              aria-label={`Play ${video.title}`}
              onClick={() => setActiveVideo(video.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveVideo(video.id);
                }
              }}
            >
              <div className="yt-thumbnail">
                <img
                  src={`https://img.youtube.com/vi/${video.id}/hqdefault.jpg`}
                  alt={video.title}
                  onLoad={(e) => {
                    if (e.currentTarget.naturalWidth <= 120) {
                      handleThumbFallback(e.currentTarget, video.fallbackThumb);
                    }
                  }}
                  onError={(e) => {
                    handleThumbFallback(e.currentTarget, video.fallbackThumb);
                  }}
                />
                <div className="yt-play-overlay">
                  <span className="yt-play-btn" aria-hidden="true">
                    <IconPlay size={15} />
                  </span>
                </div>
                <span className="yt-duration">{video.duration}</span>
              </div>

              <div className="yt-item-info">
                <h4 className="yt-item-title">{video.title}</h4>
                <div className="yt-item-meta">
                  <span className="yt-views">
                    <IconEye size={13} />
                    {video.views} views
                  </span>
                  <span className="yt-free-label">Free Lecture</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="yt-cta">
          <a
            href="https://www.youtube.com/@teachmelegal"
            target="_blank"
            rel="noopener noreferrer"
            className="yt-subscribe-link"
          >
            Subscribe on YouTube (@teachmelegal) →
          </a>
        </div>
      </div>
    </section>
  );
};

export default YouTubeLectures;
