"use client";
import { useEffect } from 'react';
import Link from 'next/link';
import { IconX, IconBookOpen, IconGraduationCap, IconArrowUpRight, IconPen } from './Icons';
import { resolvePdfViewUrl } from '../lib/catalogMerge';

/**
 * Rich lightbox preview for Books, Notes, and Courses inside the Admin Panel.
 * Displays high-res cover preview, publication metadata, live website link, and inline PDF viewer.
 */
export default function AdminCatalogPreviewModal({
  item,
  type = 'book',
  onClose,
  onEdit,
}) {
  useEffect(() => {
    if (!item) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const isBook = type === 'book';
  const rawMaterialUrl = String(item.driveUrl || item.pdfUrl || '').trim();
  const embedPdfUrl = resolvePdfViewUrl(rawMaterialUrl);
  const displayPrice = item.salePrice || item.price || '₹0';
  const originalPrice = item.originalPrice && item.originalPrice !== displayPrice ? item.originalPrice : '';

  return (
    <div className="admin-modal-backdrop" onClick={onClose}>
      <div
        className="admin-preview-modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`Preview ${item.title}`}
      >
        {/* Top Modal Header */}
        <div className="admin-preview-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
            <span className="badge badge-exam" style={{ flexShrink: 0 }}>
              {item.category || (isBook ? 'Book / Notes' : 'Course')}
            </span>
            <h2 className="admin-preview-modal-title" title={item.title}>
              {item.title}
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            {onEdit && (
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem', borderRadius: '8px' }}
                onClick={() => {
                  onClose?.();
                  onEdit(item);
                }}
              >
                <IconPen size={13} />
                <span>Edit Details</span>
              </button>
            )}
            {item.id && (
              <Link
                href={`/books/${encodeURIComponent(item.id)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="admin-action-view-link"
              >
                <span>Open Live</span>
                <IconArrowUpRight size={13} />
              </Link>
            )}
            <button
              type="button"
              onClick={onClose}
              className="admin-icon-action"
              aria-label="Close preview"
              title="Close (Esc)"
            >
              <IconX size={15} />
            </button>
          </div>
        </div>

        {/* Two-Pane Cover & Material Preview Body */}
        <div className={`admin-preview-modal-body ${embedPdfUrl ? 'has-pdf' : ''}`}>
          <div className="admin-preview-cover-pane">
            <div className="admin-preview-cover-stage">
              {item.image ? (
                <img
                  src={item.image}
                  alt={item.title}
                  className="admin-preview-cover-img"
                />
              ) : (
                <div className="admin-preview-cover-empty">
                  {isBook ? <IconBookOpen size={36} /> : <IconGraduationCap size={36} />}
                  <span>No Cover Uploaded</span>
                </div>
              )}
              <span className="admin-preview-gloss-overlay" aria-hidden="true" />
            </div>

            <div className="admin-preview-meta-list">
              <div className="admin-preview-price-row">
                <span className="admin-preview-price-sale">{displayPrice}</span>
                {originalPrice && (
                  <span className="admin-preview-price-orig">{originalPrice}</span>
                )}
                <span className={`badge ${item.active !== false ? 'badge-published' : 'badge-draft'}`} style={{ marginLeft: 'auto' }}>
                  {item.active !== false ? '● Active' : '○ Hidden'}
                </span>
              </div>

              <div className="admin-preview-meta-row">
                <span>Author</span>
                <strong>{item.author || 'Adv. Prashant Jha'}</strong>
              </div>
              <div className="admin-preview-meta-row">
                <span>Published</span>
                <strong>{item.date || 'Recently'}</strong>
              </div>
              <div className="admin-preview-meta-row">
                <span>Record ID</span>
                <strong style={{ fontFamily: 'monospace', fontSize: '0.76rem' }}>{item.id}</strong>
              </div>

              {item.description && (
                <p className="admin-preview-description">{item.description}</p>
              )}

              {rawMaterialUrl && (
                <a
                  href={rawMaterialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="admin-btn admin-btn-primary"
                  style={{ width: '100%', justifyContent: 'center', marginTop: '6px' }}
                >
                  <span>Open Attached File / Drive</span>
                  <IconArrowUpRight size={14} />
                </a>
              )}
            </div>
          </div>

          {embedPdfUrl && (
            <div className="admin-preview-pdf-pane">
              <div className="admin-preview-pdf-toolbar">
                <span>Attached PDF / Drive Document Preview</span>
                <a href={rawMaterialUrl} target="_blank" rel="noopener noreferrer">
                  Pop Out ↗
                </a>
              </div>
              <iframe
                src={embedPdfUrl}
                title={`${item.title} Material Preview`}
                className="admin-preview-pdf-iframe"
                allow="autoplay"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
