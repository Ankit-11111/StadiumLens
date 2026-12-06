import { useApiResource } from '../hooks/useApiResource.js'
import { fetchMatch } from '../services/api.js'
import { Icon } from './Icon.jsx'

function TeamMark({ name }) {
  const isIndia = name === 'India'
  const badge = name.slice(0, 2).toUpperCase()
  return (
    <div className={`grid h-11 w-11 place-items-center rounded-2xl border text-xs font-bold tracking-wide ${isIndia ? 'border-[#ff9c5b]/20 bg-[#ff9c5b]/10 text-[#ffb47f]' : 'border-[#f5cf68]/20 bg-[#f5cf68]/10 text-[#f5d879]'}`}>
      {badge}
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="min-w-[92px] border-l border-white/[0.08] pl-4 sm:min-w-[112px] sm:pl-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#a1b0a8]">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-[#f0f5f1]">{value}</p>
    </div>
  )
}

function RetryButton({ onClick }) {
  return <button type="button" onClick={onClick} className="rounded-lg border border-[#b7f36a]/20 bg-[#b7f36a]/[0.07] px-3 py-2 text-xs font-semibold text-[#c9f995] hover:bg-[#b7f36a]/[0.12]">Retry</button>
}

export function MatchHeader() {
  const { data: match, loading, error, retry } = useApiResource(fetchMatch)
  const teams = match ? [
    { name: match.team1, score: match.team1_score },
    { name: match.team2, score: match.team2_score },
  ] : []

  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101d19] shadow-[0_18px_50px_rgba(0,0,0,0.16)]" aria-label="Sample match scoreboard" aria-busy={loading}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-md border border-[#b7f36a]/20 bg-[#b7f36a]/[0.08] px-2 py-1 text-[10px] font-bold tracking-[0.14em] text-[#c9f995]">DEMO</span>
          <span className="text-xs font-medium text-[#a3b1aa]">SAMPLE DATA · ODI</span>
          <span className="text-[#4e6058]">/</span>
          <span className="text-xs text-[#83938c]">Champions Trophy · Final</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[#84958d]"><Icon name="pin" className="h-3.5 w-3.5" /> The Oval, London</div>
      </div>

      {loading && <div role="status" className="px-5 py-8 text-sm text-[#a1b0a8] sm:px-6">Loading match scoreboard…</div>}
      {!loading && error && <div role="alert" className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-6"><div><p className="text-sm font-medium text-[#ffb2a7]">Couldn’t load the match scoreboard.</p><p className="mt-1 text-xs text-[#a1b0a8]">{error}</p></div><RetryButton onClick={retry} /></div>}
      {!loading && !error && match && <>
        <div className="flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 lg:gap-5">
            {teams.map((team, index) => <div key={team.name} className="flex min-w-0 items-center gap-3 sm:gap-4">
              {index === 1 && <span className="hidden text-xs font-medium uppercase tracking-widest text-[#80918a] sm:block">vs</span>}
              <TeamMark name={team.name} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#dfe9e2]">{team.name}</p>
                <p className="mt-0.5 text-xl font-bold tabular-nums tracking-tight sm:text-[28px]">{team.score}{team.name === match.batting_team && <span className="ml-1.5 text-xs font-medium text-[#a1b0a8] sm:text-sm">({match.overs} ov)</span>}</p>
              </div>
            </div>)}
          </div>
          <div className="grid grid-cols-2 gap-y-4 sm:flex sm:items-center sm:gap-5 lg:gap-6">
            <Stat label="Current run rate" value={match.run_rate.toFixed(2)} />
            <Stat label="Required rate" value={match.required_run_rate.toFixed(2)} />
            <div className="col-span-2 border-t border-white/[0.07] pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#a1b0a8]">Innings status</p>
              <p className="mt-1 text-sm font-medium text-[#dce7df]">Batting: {match.batting_team}</p>
              <p className="mt-0.5 text-xs text-[#a1b0a8]">{match.innings_status}</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.07] bg-[#0d1915] px-5 py-3 text-xs sm:px-6">
          <span className="text-[#82928b]">Batting now <strong className="ml-1 font-semibold text-[#dce7df]">{match.batting_team}</strong></span>
          <span className="hidden h-3 w-px bg-white/10 sm:block" />
          <span className="text-[#82928b]">Score data from the StadiumLens demo API</span>
        </div>
      </>}
    </section>
  )
}
