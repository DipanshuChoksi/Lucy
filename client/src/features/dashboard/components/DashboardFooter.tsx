export function DashboardFooter() {
  return (
    <footer className="mt-auto border-t border-hairline/70 py-5 px-4 sm:py-0 sm:h-[69px] sm:flex sm:items-center sm:px-6 bg-canvas">
      <div className="max-w-[1120px] w-full mx-auto flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-4 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <div className="w-3.5 h-3.5 rounded-[3px] bg-primary flex items-center justify-center shrink-0">
            <div className="w-1.5 h-1.5 rounded-[1px] bg-canvas transform rotate-45" />
          </div>
          <span className="font-display text-caption font-semibold tracking-tight text-ink">
            Lucy
          </span>
          <span className="text-caption text-ink-tertiary sm:ml-1">
            © 2026 Developer Assistant
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
          <a
            className="text-caption text-ink-subtle hover:text-ink transition-colors"
            href="#"
          >
            Privacy
          </a>
          <a
            className="text-caption text-ink-subtle hover:text-ink transition-colors"
            href="#"
          >
            Terms
          </a>
          <a
            className="text-caption text-ink-subtle hover:text-ink transition-colors"
            href="#"
          >
            Documentation
          </a>
        </div>
      </div>
    </footer>
  );
}
