import { Icon } from './Icon.jsx'

const eventStyles = {
  run: { icon: '↗', color: 'text-[#c4e7a3] bg-[#b7f36a]/10 border-[#b7f36a]/15' },
  boundary: { icon: '4', color: 'text-[#b7f36a] bg-[#b7f36a]/10 border-[#b7f36a]/15' },
  wicket: { icon: 'W', color: 'text-[#ff9b8e] bg-[#ff7966]/10 border-[#ff7966]/20' },
  field: { icon: '↔', color: 'text-[#f4d27d] bg-[#f4d27d]/10 border-[#f4d27d]/20' },
  change: { icon: '↻', color: 'text-[#a7c8ff] bg-[#87b4ff]/10 border-[#87b4ff]/20' },
}

export function TimelineCard({ events, loading, error, retry }) {
  return (
    <section className="flex min-h-[500px] flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101d19] xl:max-h-[630px]" aria-busy={loading}>
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#b7f36a]/10 text-[#b7f36a]"><Icon name="timeline" className="h-[18px] w-[18px]" /></div>
          <div><h2 className="text-base font-semibold">Match Timeline</h2><p className="mt-0.5 text-xs text-[#a1b0a8]">Match moments · chronological</p></div>
        </div>
        <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#b7f36a]"><span className="h-1.5 w-1.5 rounded-full bg-[#b7f36a]" />Demo</span>
      </div>
      <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-1 sm:px-6">
        {loading && <p role="status" className="py-8 text-center text-sm text-[#a1b0a8]">Loading match events…</p>}
        {!loading && error && <div role="alert" className="flex flex-col items-center gap-3 py-8 text-center"><p className="text-sm font-medium text-[#ffb2a7]">Couldn’t load match events.</p><p className="text-xs leading-5 text-[#a1b0a8]">{error}</p><button type="button" onClick={retry} className="rounded-lg border border-[#b7f36a]/20 bg-[#b7f36a]/[0.07] px-3 py-2 text-xs font-semibold text-[#c9f995] hover:bg-[#b7f36a]/[0.12]">Retry</button></div>}
        {!loading && !error && events?.length === 0 && <p className="py-8 text-center text-sm text-[#a1b0a8]">No match events yet.</p>}
        {!loading && !error && events?.map((event, index) => {
          const style = eventStyles[event.event_type] || { icon: '•', color: 'text-[#a7c8ff] bg-[#87b4ff]/10 border-[#87b4ff]/20' }
          return (
            <div key={event.id} className="relative flex gap-3.5 py-4">
              {index < events.length - 1 && <span className="absolute bottom-[-3px] left-[16px] top-[48px] w-px bg-white/[0.08]" />}
              <div className={`relative z-10 grid h-[33px] w-[33px] shrink-0 place-items-center rounded-[11px] border text-xs font-bold ${style.color}`}>{style.icon}</div>
              <div className="min-w-0 flex-1 pt-0.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 break-words text-[13px] font-semibold leading-[1.45] text-[#e2eae4]">{event.title}</p>
                  <span className="shrink-0 rounded-md bg-white/[0.045] px-1.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#a1b0a8]">{event.event_type}</span>
                </div>
                <p className="mt-1 break-words text-xs leading-[1.5] text-[#a1b0a8]">{event.description}</p>
                <p className="mt-2 flex items-center gap-1 text-[11px] font-medium tabular-nums text-[#91a198]"><Icon name="clock" className="h-3 w-3" />Over {event.over}</p>
              </div>
            </div>
          )
        })}
      </div>
      <div className="border-t border-white/[0.07] p-4 sm:px-6">
        <button type="button" className="group flex w-full items-center justify-center gap-2 rounded-xl border border-[#b7f36a]/20 bg-[#b7f36a]/[0.07] px-4 py-3 text-xs font-semibold text-[#c9f995] transition-colors hover:bg-[#b7f36a]/[0.12]">
          Catch me up <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </button>
        <p className="mt-2 text-center text-[11px] text-[#91a198]">AI summary will be available in a later stage</p>
      </div>
    </section>
  )
}
