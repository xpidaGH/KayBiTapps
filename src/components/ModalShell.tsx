import React, { useEffect } from 'react';

interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  labelledBy: string;
  maxWidthClass?: string;
  header: React.ReactNode;
  footer?: React.ReactNode;
  bodyClassName?: string;
  children: React.ReactNode;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  isOpen,
  onClose,
  labelledBy,
  maxWidthClass = 'max-w-4xl',
  header,
  footer,
  bodyClassName = 'flex-1 overflow-y-auto px-5 py-6 sm:px-8',
  children,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelledBy}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={`flex max-h-[90vh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-[var(--theme-radius-card)] border border-[var(--theme-border)] bg-[var(--theme-surface)] text-[var(--theme-ink)] shadow-2xl`}
      >
        <div className="border-b border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-5 py-4">
          {header}
        </div>

        <div className={bodyClassName}>{children}</div>

        {footer && (
          <div className="border-t border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-5 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
