import { useEffect, useState } from 'react'
import { createMatchEvent, updatePlayerPosition } from '../services/api.js'
import { Icon } from './Icon.jsx'

const eventTypes = [
  { value: 'run', label: 'Runs' },
  { value: 'boundary', label: 'Boundary' },
  { value: 'wicket', label: 'Wicket' },
  { value: 'field', label: 'Field change' },
  { value: 'change', label: 'Bowling change' },
]

const emptyEvent = { event_type: 'run', title: '', description: '', over: '' }
const inputClass = 'mt-1.5 w-full rounded-xl border border-white/[0.09] bg-[#0b1713] px-3 py-2.5 text-sm text-[#e4ece6] outline-none transition-colors placeholder:text-[#91a198] focus:border-[#b7f36a]/40 disabled:cursor-not-allowed disabled:opacity-50'
const labelClass = 'text-xs font-medium text-[#aab8b0]'

function PanelHeading({ id, icon, title, description }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#b7f36a]/10 text-[#b7f36a]"><Icon name={icon} className="h-[18px] w-[18px]" /></div>
      <div><h3 id={id} className="text-sm font-semibold text-[#edf3ee]">{title}</h3><p className="mt-0.5 text-xs text-[#a1b0a8]">{description}</p></div>
    </div>
  )
}

function Notice({ notice }) {
  if (!notice) return null
  const success = notice.kind === 'success'
  return (
    <p role={success ? 'status' : 'alert'} className={`mt-3 rounded-lg border px-3 py-2 text-xs leading-5 ${success ? 'border-[#b7f36a]/15 bg-[#b7f36a]/[0.05] text-[#c9f995]' : 'border-[#ff7966]/20 bg-[#ff7966]/[0.05] text-[#ffb2a7]'}`}>
      {notice.message}
    </p>
  )
}

function CoordinateInput({ axis, value, max, onChange, disabled }) {
  return (
    <label className={labelClass}>
      {axis} coordinate <span className="text-[#71827a]">(0–{max})</span>
      <input
        type="number"
        min="0"
        max={max}
        step="1"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
        disabled={disabled}
        required
      />
    </label>
  )
}

function activityDescription(eventType) {
  if (eventType === 'boundary') return 'Added a boundary event'
  if (eventType === 'change') return 'Recorded a bowling change'
  if (eventType === 'wicket') return 'Recorded a wicket'
  if (eventType === 'field') return 'Recorded a field change'
  return 'Added a runs event'
}

export function OperatorPanel({
  players,
  playersLoading,
  playersError,
  retryPlayers,
  onPlayerUpdated,
  onEventCreated,
}) {
  const [selectedPlayerId, setSelectedPlayerId] = useState('')
  const [coordinates, setCoordinates] = useState({ x: '', y: '' })
  const [positionNotice, setPositionNotice] = useState(null)
  const [savingPosition, setSavingPosition] = useState(false)
  const [eventForm, setEventForm] = useState(emptyEvent)
  const [eventNotice, setEventNotice] = useState(null)
  const [addingEvent, setAddingEvent] = useState(false)
  const [activity, setActivity] = useState([])

  const selectedPlayer = players.find((player) => player.id === selectedPlayerId)

  useEffect(() => {
    if (players.length === 0) return
    const selectedStillExists = players.some((player) => player.id === selectedPlayerId)
    if (!selectedStillExists) {
      const firstPlayer = players[0]
      setSelectedPlayerId(firstPlayer.id)
      setCoordinates({ x: String(firstPlayer.x), y: String(firstPlayer.y) })
    }
  }, [players, selectedPlayerId])

  function addActivity(label, detail) {
    setActivity((items) => [{ id: `${Date.now()}-${items.length}`, label, detail }, ...items])
  }

  function selectPlayer(playerId) {
    const player = players.find((item) => item.id === playerId)
    if (!player) return
    setSelectedPlayerId(playerId)
    setCoordinates({ x: String(player.x), y: String(player.y) })
    setPositionNotice(null)
  }

  function resetPosition() {
    if (!selectedPlayer) return
    setCoordinates({ x: String(selectedPlayer.x), y: String(selectedPlayer.y) })
    setPositionNotice(null)
  }

  async function savePosition(event) {
    event.preventDefault()
    if (savingPosition) return
    if (!selectedPlayer) {
      setPositionNotice({ kind: 'error', message: 'Select a player before saving a position.' })
      return
    }

    const x = Number(coordinates.x)
    const y = Number(coordinates.y)
    if (coordinates.x.trim() === '' || !Number.isFinite(x) || x < 0 || x > 600) {
      setPositionNotice({ kind: 'error', message: 'X must be a number from 0 to 600.' })
      return
    }
    if (coordinates.y.trim() === '' || !Number.isFinite(y) || y < 0 || y > 720) {
      setPositionNotice({ kind: 'error', message: 'Y must be a number from 0 to 720.' })
      return
    }

    setSavingPosition(true)
    setPositionNotice(null)
    try {
      const updatedPlayer = await updatePlayerPosition(selectedPlayer.id, x, y)
      setCoordinates({ x: String(updatedPlayer.x), y: String(updatedPlayer.y) })
      setPositionNotice({ kind: 'success', message: `Saved ${updatedPlayer.name}'s position at X ${updatedPlayer.x}, Y ${updatedPlayer.y}.` })
      addActivity(`Updated ${updatedPlayer.name}'s position`, `${updatedPlayer.role} · X ${updatedPlayer.x}, Y ${updatedPlayer.y}`)
      onPlayerUpdated()
    } catch (error) {
      setPositionNotice({ kind: 'error', message: error.message || 'Could not save this player position. Try again.' })
    } finally {
      setSavingPosition(false)
    }
  }

  function updateEventField(field, value) {
    setEventForm((current) => ({ ...current, [field]: value }))
    setEventNotice(null)
  }

  async function submitEvent(event) {
    event.preventDefault()
    if (addingEvent) return

    const title = eventForm.title.trim()
    const description = eventForm.description.trim()
    const over = eventForm.over.trim()
    if (!title || !description || !over) {
      setEventNotice({ kind: 'error', message: 'Enter a title, description, and over number.' })
      return
    }
    if (title.length > 200 || description.length > 500 || over.length > 20) {
      setEventNotice({ kind: 'error', message: 'The title, description, or over value is longer than the API allows.' })
      return
    }
    if (!Number.isFinite(Number(over)) || Number(over) < 0) {
      setEventNotice({ kind: 'error', message: 'Over must be a number such as 32.4.' })
      return
    }

    const newEvent = { event_type: eventForm.event_type, title, description, over }
    setAddingEvent(true)
    setEventNotice(null)
    try {
      const createdEvent = await createMatchEvent(newEvent)
      setEventNotice({ kind: 'success', message: `Added “${createdEvent.title}” to the match timeline.` })
      addActivity(activityDescription(createdEvent.event_type), `${createdEvent.title} · Over ${createdEvent.over}`)
      setEventForm(emptyEvent)
      onEventCreated()
    } catch (error) {
      setEventNotice({ kind: 'error', message: error.message || 'Could not add this event. Check the details and try again.' })
    } finally {
      setAddingEvent(false)
    }
  }

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-[#b7f36a]/15 bg-[#0d1915]" aria-labelledby="operator-controls-title">
      <div className="flex flex-col justify-between gap-3 border-b border-white/[0.07] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#b7f36a]">Operator workspace · match controls</p>
          <h2 id="operator-controls-title" className="mt-1 text-lg font-semibold tracking-tight text-[#f0f5f1]">Operator Controls</h2>
          <p className="mt-1 text-xs leading-5 text-[#84958d]">Update field positions and add events to the match timeline.</p>
        </div>
        <span className="w-fit rounded-full border border-[#b7f36a]/15 bg-[#b7f36a]/[0.04] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-[#c9f995]">Match operator</span>
      </div>

      <div className="grid gap-4 p-4 sm:p-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-white/[0.07] bg-[#101d19] p-4 sm:p-5" aria-labelledby="position-editor-title">
          <PanelHeading id="position-editor-title" icon="field" title="Player Position Editor" description="Select a player and save their field coordinates." />
          <form onSubmit={savePosition} aria-busy={savingPosition}>
            <label htmlFor="operator-player" className={labelClass}>Player</label>
            <select id="operator-player" value={selectedPlayerId} onChange={(event) => selectPlayer(event.target.value)} className={inputClass} disabled={playersLoading || Boolean(playersError) || savingPosition} required>
              {playersLoading && <option value="">Loading players…</option>}
              {playersError && <option value="">Players unavailable</option>}
              {players.map((player) => <option key={player.id} value={player.id}>{player.name} · {player.role}</option>)}
            </select>
            {playersError && <div role="alert" className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#ffb2a7]"><span>Couldn’t load players: {playersError}</span><button type="button" onClick={retryPlayers} className="font-semibold text-[#c9f995] underline underline-offset-2">Retry</button></div>}

            {selectedPlayer && <>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
                <span className="text-xs text-[#80918a]">Selected player</span>
                <span className="text-xs font-medium text-[#dce7df]">{selectedPlayer.name} <span className="text-[#91a198]">· {selectedPlayer.role}</span></span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div><p className={labelClass}>Current X</p><p className="mt-1 text-sm font-semibold tabular-nums text-[#dce7df]">{selectedPlayer.x}</p></div>
                <div><p className={labelClass}>Current Y</p><p className="mt-1 text-sm font-semibold tabular-nums text-[#dce7df]">{selectedPlayer.y}</p></div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <CoordinateInput axis="New X" value={coordinates.x} max={600} onChange={(x) => setCoordinates((current) => ({ ...current, x }))} disabled={savingPosition} />
                <CoordinateInput axis="New Y" value={coordinates.y} max={720} onChange={(y) => setCoordinates((current) => ({ ...current, y }))} disabled={savingPosition} />
              </div>
      <p className="mt-2 text-[11px] text-[#91a198]">SVG viewBox coordinates · X 0–600 · Y 0–720</p>
            </>}

            <div className="mt-5 flex flex-wrap gap-2">
              <button type="submit" disabled={savingPosition || playersLoading || Boolean(playersError) || !selectedPlayer} className="rounded-xl bg-[#b7f36a] px-4 py-2.5 text-xs font-semibold text-[#152215] transition-colors hover:bg-[#c8ff81] disabled:cursor-wait disabled:opacity-60">{savingPosition ? 'Saving…' : 'Save Position'}</button>
              <button type="button" onClick={resetPosition} disabled={!selectedPlayer || savingPosition} className="rounded-xl border border-white/[0.1] bg-white/[0.025] px-4 py-2.5 text-xs font-semibold text-[#b5c1b9] hover:bg-white/[0.05] disabled:opacity-50">Cancel / Reset</button>
            </div>
            <Notice notice={positionNotice} />
          </form>
        </section>

        <section className="rounded-2xl border border-white/[0.07] bg-[#101d19] p-4 sm:p-5" aria-labelledby="add-event-title">
          <PanelHeading id="add-event-title" icon="timeline" title="Add Match Event" description="Add an event to the spectator match timeline." />
          <form onSubmit={submitEvent} aria-busy={addingEvent}>
            <label htmlFor="event-type" className={labelClass}>Event type</label>
            <select id="event-type" value={eventForm.event_type} onChange={(event) => updateEventField('event_type', event.target.value)} className={inputClass} disabled={addingEvent}>
              {eventTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
            </select>

            <label htmlFor="event-title" className={`${labelClass} mt-4 block`}>Event title</label>
            <input id="event-title" type="text" maxLength="200" required placeholder="e.g. FOUR · Gill finds the gap" value={eventForm.title} onChange={(event) => updateEventField('title', event.target.value)} className={inputClass} disabled={addingEvent} />

            <label htmlFor="event-description" className={`${labelClass} mt-4 block`}>Description</label>
            <textarea id="event-description" maxLength="500" required rows="3" placeholder="Add a short description of the moment" value={eventForm.description} onChange={(event) => updateEventField('description', event.target.value)} className={`${inputClass} resize-y`} disabled={addingEvent} />

            <label htmlFor="event-over" className={`${labelClass} mt-4 block`}>Over number</label>
            <input id="event-over" type="number" min="0" step="0.1" required placeholder="e.g. 32.4" value={eventForm.over} onChange={(event) => updateEventField('over', event.target.value)} className={inputClass} disabled={addingEvent} />
            <p className="mt-2 text-[11px] text-[#91a198]">The API stores the over as text (for example, 32.4).</p>

            <div className="mt-5">
              <button type="submit" disabled={addingEvent} className="rounded-xl border border-[#b7f36a]/20 bg-[#b7f36a]/[0.08] px-4 py-2.5 text-xs font-semibold text-[#c9f995] transition-colors hover:bg-[#b7f36a]/[0.13] disabled:cursor-wait disabled:opacity-60">{addingEvent ? 'Adding…' : 'Add Event'}</button>
            </div>
            <Notice notice={eventNotice} />
          </form>
        </section>
      </div>

      <section className="border-t border-white/[0.07] px-5 py-5 sm:px-6" aria-labelledby="recent-activity-title">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><h3 id="recent-activity-title" className="text-sm font-semibold text-[#edf3ee]">Recent Operator Activity</h3><p className="mt-1 text-xs text-[#a1b0a8]">Successful actions in this app session only · not a saved activity log</p></div>
          <span className="rounded-md border border-white/[0.08] px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-[#819189]">Session activity</span>
        </div>
        {activity.length === 0
          ? <p className="mt-4 rounded-xl border border-dashed border-white/[0.08] px-3 py-4 text-center text-xs text-[#a1b0a8]">Successful operator actions will appear here while this app session is open.</p>
          : <div className="mt-4 grid gap-2 md:grid-cols-3">
            {activity.map((item) => (
              <div key={item.id} className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#b7f36a]/70" />
                <div className="min-w-0"><p className="break-words text-xs font-medium text-[#dce7df]">{item.label}</p><p className="mt-1 break-words text-xs text-[#a1b0a8]">{item.detail}</p><p className="mt-1.5 text-[10px] uppercase tracking-wide text-[#91a198]">This session</p></div>
              </div>
            ))}
          </div>}
      </section>
    </section>
  )
}
