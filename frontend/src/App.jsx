import { fetchEvents, fetchPlayers } from './services/api.js'
import { useApiResource } from './hooks/useApiResource.js'
import { CompanionCard } from './components/CompanionCard.jsx'
import { FieldCard } from './components/FieldCard.jsx'
import { MatchHeader } from './components/MatchHeader.jsx'
import { Navigation } from './components/Navigation.jsx'
import { OperatorPanel } from './components/OperatorPanel.jsx'
import { TimelineCard } from './components/TimelineCard.jsx'

function App() {
  const playersResource = useApiResource(fetchPlayers)
  const eventsResource = useApiResource(fetchEvents)

  return (
    <div className="min-h-screen bg-[#07110f] text-[#f3f7f4]">
      <Navigation />
      <main className="mx-auto max-w-[1440px] px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8ca49a]">Match centre</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">See the game differently.</h1>
          </div>
          <p className="max-w-md text-sm leading-6 text-[#91a29a]">See more. Understand more. Enjoy the game.</p>
        </div>

        <MatchHeader />

        <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.85fr)]">
          <FieldCard
            playerRecords={playersResource.data || []}
            loading={playersResource.loading}
            error={playersResource.error}
            retry={playersResource.retry}
          />
          <TimelineCard
            events={eventsResource.data || []}
            loading={eventsResource.loading}
            error={eventsResource.error}
            retry={eventsResource.retry}
          />
        </div>

        <div className="mt-5">
          <CompanionCard />
        </div>
        <OperatorPanel
          players={playersResource.data || []}
          playersLoading={playersResource.loading}
          playersError={playersResource.error}
          retryPlayers={playersResource.retry}
          onPlayerUpdated={playersResource.retry}
          onEventCreated={eventsResource.retry}
        />
        <footer className="mt-8 flex flex-col gap-2 border-t border-white/[0.07] pt-5 text-xs text-[#91a198] sm:flex-row sm:items-center sm:justify-between">
          <span>StadiumLens · Your seat-side view of the game</span>
          <span>Simulated match · Sample data only</span>
        </footer>
      </main>
    </div>
  )
}

export default App
