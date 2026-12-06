import { Icon } from './Icon.jsx'

export function Navigation() {
  return (
    <header className="border-b border-white/[0.07] bg-[#0a1512]/90">
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#b7f36a] text-[#102014]">
            <Icon name="field" className="h-5 w-5" strokeWidth={2} />
          </div>
          <span className="text-lg font-semibold tracking-tight">Stadium<span className="text-[#b7f36a]">Lens</span></span>
          <span className="ml-2 hidden h-6 w-px bg-white/10 sm:block" />
          <span className="hidden text-sm text-[#aab8b1] sm:block">Match Centre</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#b7f36a]/20 bg-[#b7f36a]/[0.08] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#c9f995]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#b7f36a]" />
            <span className="hidden sm:inline">Simulated demo</span><span className="sm:hidden">Demo</span>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#192823] text-xs font-semibold text-[#d8e4dc]" aria-label="Profile placeholder">SL</div>
        </div>
      </div>
    </header>
  )
}
