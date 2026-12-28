import React, { useMemo } from 'react';
import type { Team, OddsMovers as OddsMoversType, TeamSchedule } from '@/types/team';
import { TournamentDashboard } from '@/components/TournamentDashboard';
import { OddsMovers } from '@/components/OddsMovers';
import { BubbleSidebar } from '@/components/BubbleSidebar';
import { BubbleGames } from '@/components/BubbleGames';
import { calculateBracket } from '@/lib/bracketProjection';
import { UpdatesPill } from '@/components/UpdatesPill';
import { SectionGate } from '@/components/SectionGate';
import { PHASE } from '@/lib/config';

type BubbleWatchViewProps = {
  teams: Team[];
  oddsMovers?: OddsMoversType;
  allSchedules: Record<string, TeamSchedule>;
  onTeamSelect: (slug: string) => void;
  lastUpdated?: number | string | null;
  formatRelativeTime?: (t: number | string) => string;
};

export function BubbleWatchView({ 
  teams, 
  oddsMovers, 
  allSchedules,
  onTeamSelect,
  lastUpdated,
  formatRelativeTime
}: BubbleWatchViewProps) {
  // Calculate bracket projection for sidebar data
  const projection = useMemo(() => calculateBracket(teams), [teams]);
  const {
    openingRoundAtLargeList,
    lastEightByesList,
    bubbleTeams,
    teamSeedMap
  } = projection;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="pt-12 lg:pt-16 pb-8" style={{
        backgroundImage: `linear-gradient(to bottom, hsla(212, 72%, 59%, 0.12), transparent), url("data:image/svg+xml,<svg id='patternId' width='100%' height='100%' xmlns='http://www.w3.org/2000/svg'><defs><pattern id='a' patternUnits='userSpaceOnUse' width='28' height='28' patternTransform='scale(1) rotate(0)'><rect x='0' y='0' width='100%' height='100%' fill='rgba(0,0,0,0)'/><path d='M3.25 10h13.5M10 3.25v13.5' transform='translate(4,0)' stroke-linecap='square' stroke-width='1' stroke='rgba(0,0,0,0.03)' fill='none'/></pattern></defs><rect width='800%' height='800%' transform='translate(0,0)' fill='url(%23a)'/></svg>")`
      }}>
        <div className="max-w-screen-xl mx-auto px-6 lg:px-12">
          <div className="mb-8">
            <UpdatesPill lastUpdated={lastUpdated} />
            <h1 className="text-4xl lg:text-5xl font-extrabold text-gray-900 mt-4 mb-2 ibm-plex-sans">
              Bubble Watch
            </h1>
            <p className="text-gray-600 text-lg">
              {PHASE === 'preseason'
                ? 'Bubble tracking, projections and critical games switch on as the season gets under way.'
                : 'Updated projections and critical upcoming games for teams chasing at-large bids'}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 lg:px-12 pb-12">
          <div className="space-y-12 lg:space-y-16">
            {/* Tournament Dashboard */}
            <div>
              <SectionGate id="bubble.dashboard" title="Tournament dashboard">
                <TournamentDashboard teams={teams} projection={projection} onTeamSelect={onTeamSelect} hideSections={['autobids', 'locks']} />
              </SectionGate>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">

            <div className='col-span-1 md:col-span-8'>
                <h2 className="text-3xl font-extrabold text-gray-900 mb-2 ibm-plex-sans">
                Bracket projection
                </h2>
                <p className="text-gray-600 mb-6 text-sm">Which bubble teams are currently in the field?</p>
                <SectionGate id="bubble.projection" title="Bubble projection">
                  <BubbleSidebar
                  lastByesList={lastEightByesList}
                  openingRoundList={openingRoundAtLargeList}
                  firstFourOut={bubbleTeams.slice(0, 4)}
                  nextFourOut={bubbleTeams.slice(4, 8)}
                  onTeamSelect={onTeamSelect}
                  variant="list"
                  teamSeedMap={teamSeedMap}
                  />
                </SectionGate>
                
                <a href="/bracket" className="text-xs text-gray-500 hover:text-gray-800 underline cursor-pointer mt-4 inline-block">
                    Full projected bracket »
                </a>            
            
            </div>
            {/* Bubble Games Today */}
            <div className='col-span-1 md:col-span-4'>
              <SectionGate id="bubble.games" title="Critical games">
                <BubbleGames 
                  teams={teams} 
                  allSchedules={allSchedules}
                  onTeamSelect={onTeamSelect}
                />
              </SectionGate>
            </div>

            </div>

            
          </div>

          <div className="py-12 lg:py-16max-w-screen-xl mx-auto">
            <SectionGate id="bubble.movers" title="Odds movers">
              <OddsMovers moversData={oddsMovers} onTeamSelect={onTeamSelect} />
            </SectionGate>
          </div>

      </div>
    </div>
  );
}
