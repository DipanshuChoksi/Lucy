export function DashboardFooter() {
  return (
    <footer className="mt-auto border-t border-hairline py-8 px-6 bg-canvas">
      <div className="max-w-container-max mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-3.5 h-3.5 rounded-[3px] bg-primary flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-[1px] bg-canvas transform rotate-45" />
          </div>
          <span className="font-display text-caption font-semibold tracking-tight text-ink">
            Lucy
          </span>
          <span className="text-caption text-ink-tertiary ml-2">
            © 2026 Developer Assistant
          </span>
        </div>

        <div className="flex gap-6">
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
