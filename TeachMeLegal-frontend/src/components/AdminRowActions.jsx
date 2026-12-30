"use client";
import Link from 'next/link';
import { IconPen, IconBin, IconEye } from './Icons';

/**
 * Uniform editorial table row actions using hairline View, Pen (edit), and Bin (delete) icon buttons.
 */
export default function AdminRowActions({
  viewHref = '',
  onView = null,
  viewLabel = 'View ↗',
  showViewIcon = false,
  editHref = '',
  onEdit = null,
  onDelete = null,
  itemTitle = 'item',
}) {
  const editAriaLabel = `Edit ${itemTitle}`;
  const deleteAriaLabel = `Delete ${itemTitle}`;
  const viewAriaLabel = `View ${itemTitle}`;

  return (
    <div className="admin-action-group">
      {viewHref ? (
        <Link
          href={viewHref}
          target="_blank"
          rel="noopener noreferrer"
          className="admin-action-view-link"
          title={viewAriaLabel}
          aria-label={viewAriaLabel}
        >
          {showViewIcon && <IconEye size={14} />}
          <span>{viewLabel}</span>
        </Link>
      ) : onView ? (
        <button
          type="button"
          onClick={onView}
          className="admin-action-view-link"
          title={viewAriaLabel}
          aria-label={viewAriaLabel}
        >
          {showViewIcon && <IconEye size={14} />}
          <span>{viewLabel}</span>
        </button>
      ) : null}

      {editHref ? (
        <Link
          href={editHref}
          className="admin-icon-action edit"
          title={editAriaLabel}
          aria-label={editAriaLabel}
        >
          <IconPen size={15} />
        </Link>
      ) : onEdit ? (
        <button
          type="button"
          onClick={onEdit}
          className="admin-icon-action edit"
          title={editAriaLabel}
          aria-label={editAriaLabel}
        >
          <IconPen size={15} />
        </button>
      ) : null}

      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          className="admin-icon-action delete"
          title={deleteAriaLabel}
          aria-label={deleteAriaLabel}
        >
          <IconBin size={15} />
        </button>
      )}
    </div>
  );
}
