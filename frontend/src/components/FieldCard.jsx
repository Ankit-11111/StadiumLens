import { useState } from 'react'
import { Icon } from './Icon.jsx'

const LABEL_POSITIONS = {
  bowler: 'top',
  wicketkeeper: 'bottom',
  striker: 'left',
  'non-striker': 'right',
  'mid-off': 'left',
  'mid-on': 'left',
  'square-leg': 'left',
  'fine-leg': 'left',
}

function FieldLines() {
  return (
    <g aria-hidden="true">
      <defs>
        <radialGradient id="grass" cx="50%" cy="44%" r="64%">
          <stop offset="0%" stopColor="#2a5a39" />
          <stop offset="68%" stopColor="#1e482f" />
          <stop offset="100%" stopColor="#143523" />
        </radialGradient>
        <pattern id="mow-lines" width="42" height="42" patternTransform="rotate(22)" patternUnits="userSpaceOnUse">
          <rect width="21" height="42" fill="#ffffff" opacity=".018" />
        </pattern>
      </defs>
      {/* Oval ground, boundary rope and mown grass */}
      <ellipse cx="300" cy="360" rx="274" ry="337" fill="url(#grass)" stroke="#b7da9a" strokeOpacity=".72" strokeWidth="3" />
      <ellipse cx="300" cy="360" rx="266" ry="329" fill="url(#mow-lines)" stroke="#d9edbf" strokeOpacity=".22" strokeWidth="1.5" />
      {/* Inner fielding circle */}
      <ellipse cx="300" cy="360" rx="169" ry="211" fill="none" stroke="#d4e7c4" strokeOpacity=".58" strokeWidth="1.5" strokeDasharray="5 6" />
      <ellipse cx="300" cy="360" rx="161" ry="202" fill="none" stroke="#d4e7c4" strokeOpacity=".14" strokeWidth="1" />
      {/* Pitch and protected area */}
      <rect x="258" y="205" width="84" height="310" rx="3" fill="#b6a474" fillOpacity=".36" stroke="#eddfb7" strokeOpacity=".42" strokeWidth="1.5" />
      <rect x="276" y="211" width="48" height="298" fill="#d2bf8c" fillOpacity=".13" />
      {/* Bowling and popping creases at both wickets */}
      <path d="M253 236H347 M265 252H335 M253 484H347 M265 468H335" stroke="#fff4d7" strokeOpacity=".9" strokeWidth="2" />
      <path d="M267 246h-10m0 0v12m76-12h10m0 0v12M267 474h-10m0 0v-12m76 12h10m0 0v-12" fill="none" stroke="#fff4d7" strokeOpacity=".7" strokeWidth="1.5" />
      {/* Stumps at the bowler and striker ends */}
      <g stroke="#fff5dc" strokeWidth="3" strokeLinecap="round">
        <path d="M292 230v10m8-10v10m8-10v10M292 480v10m8-10v10m8-10v10" />
      </g>
      <g fill="#fff5dc" opacity=".85"><rect x="291" y="227" width="18" height="2.5" rx="1" /><rect x="291" y="477" width="18" height="2.5" rx="1" /></g>
    </g>
  )
}

function PlayerMarker({ player, selected, onSelect }) {
  const isBatter = player.type === 'batter'
  const isMoved = player.has_moved
  const fill = isBatter ? '#f3d782' : isMoved ? '#f5a767' : '#b7f36a'
  const labelWidth = Math.max(64, Math.min(126, player.name.length * 6.1 + 16))
  const labelPosition = LABEL_POSITIONS[player.id] || (player.x < 300 ? 'left' : 'right')
  const labelX = labelPosition === 'left' ? player.x - labelWidth / 2 - 24 : labelPosition === 'right' ? player.x + 24 : player.x - labelWidth / 2
  const labelY = labelPosition === 'top' ? player.y - 39 : labelPosition === 'bottom' ? player.y + 25 : player.y - 8

  return (
    <g
      className="player-marker"
      role="button"
      tabIndex="0"
      aria-label={`${player.name}, ${player.role}, ${player.team}${isMoved ? ', recently moved' : ''}`}
      aria-pressed={selected}
      onClick={() => onSelect(player.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect(player.id)
        }
      }}
    >
      {isMoved && player.previous_x != null && player.previous_y != null && <g aria-hidden="true">
        <line x1={player.previous_x} y1={player.previous_y} x2={player.x} y2={player.y} stroke="#ffbd78" strokeOpacity=".75" strokeWidth="2" strokeDasharray="4 4" />
        <circle cx={player.previous_x} cy={player.previous_y} r="8" fill="none" stroke="#ffbd78" strokeOpacity=".75" strokeWidth="1.5" strokeDasharray="3 3" />
      </g>}
      {selected && <circle cx={player.x} cy={player.y} r="23" fill={fill} fillOpacity=".2" stroke="#fff" strokeWidth="2" />}
      <circle className="player-focus-ring" cx={player.x} cy={player.y} r="26" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="3 2" />
      {isMoved && <circle cx={player.x} cy={player.y} r="15" fill="none" stroke="#ffc488" strokeWidth="1.5" />}
      <circle cx={player.x} cy={player.y} r={selected ? 11 : 9} fill={fill} stroke={selected ? '#fff' : '#142519'} strokeWidth={selected ? 3 : 2.5} />
      <circle cx={player.x} cy={player.y} r="3" fill="#17251b" />
      <rect x={labelX} y={labelY} width={labelWidth} height="18" rx="5" fill="#08150f" fillOpacity=".9" stroke={selected ? '#ffffff' : '#e7f2e1'} strokeOpacity={selected ? '.58' : '.14'} />
      <text x={labelX + labelWidth / 2} y={labelY + 12.2} textAnchor="middle" fill={selected ? '#fff' : '#e0e9df'} fontSize="9.5" fontWeight={selected ? '700' : '600'}>{player.name}</text>
    </g>
  )
}

function PlayerInfo({ player, onClose }) {
  if (!player) return null
  const isBatter = player.type === 'batter'
  return (
    <div className="absolute left-3 top-3 z-10 w-[min(220px,calc(100%-24px))] rounded-xl border border-white/15 bg-[#09150f]/95 p-3 shadow-xl backdrop-blur-sm sm:left-4 sm:top-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-white">{player.name}</p>
          <p className="mt-1 text-xs text-[#9cad9f]">{player.team} · {player.role}</p>
        </div>
        <button type="button" aria-label="Close player details" onClick={onClose} className="rounded px-1 text-lg leading-none text-[#9cad9f] hover:text-white">×</button>
      </div>
      <span className={`mt-2 inline-flex rounded-md px-2 py-1 text-[9px] font-semibold uppercase tracking-wider ${isBatter ? 'bg-[#f3d782]/10 text-[#f3d782]' : 'bg-[#b7f36a]/10 text-[#c8f394]'}`}>
        {isBatter ? 'Batting side' : isBowler(player) ? 'Bowler · Fielding side' : 'Fielding side'}
      </span>
      {player.has_moved && <p className="mt-2 text-[10px] text-[#ffbd78]">Recently moved to a new position</p>}
    </div>
  )
}

function isBowler(player) {
  return player.id === 'bowler'
}

export function FieldCard({ playerRecords, loading, error, retry }) {
  const [selectedId, setSelectedId] = useState(null)
  const players = (playerRecords || []).map((player) => ({
    ...player,
    type: player.id === 'striker' || player.id === 'non-striker' ? 'batter' : 'fielder',
  }))
  const fieldersCount = players.filter((player) => player.type === 'fielder').length
  const battersCount = players.filter((player) => player.type === 'batter').length
  const selectedPlayer = players.find((player) => player.id === selectedId)

  return (
    <section className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101d19]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#b7f36a]/10 text-[#b7f36a]"><Icon name="field" className="h-[18px] w-[18px]" /></div>
          <div><h2 className="text-base font-semibold">Interactive Field View</h2><p className="mt-0.5 text-xs text-[#a1b0a8]">India batting · Australia fielding · 2nd innings</p></div>
        </div>
        <span className="rounded-lg border border-white/[0.08] bg-white/[0.025] px-2.5 py-1.5 text-[10px] font-semibold tracking-wide text-[#c9f995]">DEMO POSITIONING</span>
      </div>
      <div className="p-4 sm:p-6">
        {loading && <div role="status" className="grid min-h-[300px] place-items-center text-sm text-[#a1b0a8]">Loading players from the match API…</div>}
        {!loading && error && <div role="alert" className="flex min-h-[300px] flex-col items-center justify-center gap-3 text-center"><p className="text-sm font-medium text-[#ffb2a7]">Couldn’t load field positions.</p><p className="max-w-md text-xs leading-5 text-[#a1b0a8]">{error}</p><button type="button" onClick={retry} className="rounded-lg border border-[#b7f36a]/20 bg-[#b7f36a]/[0.07] px-3 py-2 text-xs font-semibold text-[#c9f995] hover:bg-[#b7f36a]/[0.12]">Retry</button></div>}
        {!loading && !error && <div className="field-scroll-region relative mx-auto w-full max-w-[570px] overflow-x-auto sm:overflow-visible" tabIndex={0} aria-label="Scrollable cricket field; use the player markers to view details">
          <PlayerInfo player={selectedPlayer} onClose={() => setSelectedId(null)} />
          <svg viewBox="0 0 600 720" role="group" aria-label="Top-down cricket field showing eleven Australian fielders and two Indian batters" className="block h-auto w-full min-w-[480px] overflow-visible sm:min-w-0">
            <FieldLines />
            {players.map((player) => (
              <PlayerMarker key={player.id} player={player} selected={player.id === selectedId} onSelect={setSelectedId} />
            ))}
          </svg>
        </div>}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-white/[0.07] pt-4 text-[11px] text-[#c0cbc4] sm:gap-x-6">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-[#d8ffac] bg-[#b7f36a]" />Fielders <span className="text-[#73847b]">({fieldersCount})</span></span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-[#fff1bc] bg-[#f3d782]" />Batters <span className="text-[#73847b]">({battersCount})</span></span>
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-[#ffc488] bg-[#f5a767]" />Recently moved</span>
        </div>
        <p className="mt-3 text-center text-[11px] leading-5 text-[#91a198]">Select any marker to view player details. Dashed trails show sample position changes. On small screens, scroll the field sideways to read labels.</p>
      </div>
    </section>
  )
}
