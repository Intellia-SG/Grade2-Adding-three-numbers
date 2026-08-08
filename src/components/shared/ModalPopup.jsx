import React from 'react';

/**
 * ModalPopup component for consistent animated popups across all phases.
 * 
 * Types:
 * - 'instruction': Displays guide info before/during phase.
 * - 'hint': Displays hint for current question.
 * - 'success': Displays correct answer celebrate modal with XP.
 * - 'error': Displays incorrect answer retry modal.
 * - 'achievement': Displays badge unlock or streak milestone.
 * - 'summary': Displays completion summary.
 * - 'exit': Displays exit confirmation modal.
 */
export default function ModalPopup({
  isOpen = true,
  type = 'instruction', // 'instruction' | 'hint' | 'success' | 'error' | 'achievement' | 'summary' | 'exit'
  title,
  subtitle,
  icon,
  children,
  primaryBtnText = 'Continue',
  onPrimary,
  secondaryBtnText,
  onSecondary,
  onClose,
  xpEarned,
}) {
  if (!isOpen) return null;

  const defaultIcons = {
    instruction: '💡',
    hint: '🔍',
    success: '🎉',
    error: '💪',
    achievement: '🏆',
    summary: '🌟',
    exit: '🚪',
  };

  const currentIcon = icon || defaultIcons[type] || '✨';

  const typeHeaderClass = {
    success: 'modal-header-success',
    error: 'modal-header-error',
    achievement: 'modal-header-achievement',
    summary: 'modal-header-summary',
  }[type] || '';

  return (
    <div className="modal-backdrop" onClick={onClose || onSecondary}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className={`modal-header ${typeHeaderClass}`}>
          <div className="modal-icon-badge">{currentIcon}</div>
          {title && <h3 className="modal-title">{title}</h3>}
          {subtitle && <p className="modal-subtitle">{subtitle}</p>}
        </div>

        {xpEarned && xpEarned > 0 && (
          <div className="modal-xp-pill">
            +{xpEarned} XP ⚡
          </div>
        )}

        <div className="modal-body">
          {children}
        </div>

        <div className="modal-actions">
          {secondaryBtnText && (
            <button
              className="btn-secondary modal-btn"
              onClick={onSecondary || onClose}
            >
              {secondaryBtnText}
            </button>
          )}
          {primaryBtnText && onPrimary && (
            <button
              className="btn-primary modal-btn"
              onClick={onPrimary}
            >
              {primaryBtnText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
