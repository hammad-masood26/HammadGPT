/** The angular H from the project's existing favicon, redrawn for small sizes. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={className} width="30" height="30" viewBox="0 0 32 36" aria-hidden="true" fill="currentColor">
      <path d="M2 3 9.5 9v7h10l10-6.5v17L22 35V22H12L2 29V3Zm0 28 7.5-5v5L2 35v-4ZM16 4.5 21 1h8.5v6.5L22 13V7l-6 4V4.5Z" />
    </svg>
  );
}

export function Brand() {
  return <span className="wordmark" role="img" aria-label="Hammad GPT"><BrandMark className="wordmark-initial" /><span>ammad GPT</span></span>;
}
