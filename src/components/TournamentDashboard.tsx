import React from 'react';
import type { Team } from '@/types/team';
import type { BracketProjection } from '@/lib/bracketProjection';
import { TOURNAMENT_STATUS_THRESHOLDS } from '@/lib/utils';

type TournamentDashboardProps = {
  teams: Team[];
  projection: BracketProjection;
  onTeamSelect?: (slug: string) => void;
  hideSections?: Array<'autobids' | 'locks'>;
};

export function TournamentDashboard({ teams, projection, onTeamSelect, hideSections = [] }: TournamentDashboardProps) {
  const teamId = (t: Team) => t.espnId || t.slug;

  // Use the bracket projection's auto-bids so this view matches the full bracket
  const conferenceLeaders = projection.autoBidTeams;
  const isLeader = (t: Team) => conferenceLeaders.has(teamId(t));

  const autobids = projection.autoBidList.length;

  const autobidTeams = [...projection.autoBidList]
    .sort((a, b) => a.shortName.localeCompare(b.shortName));

  const locksTeams = teams
    .filter(t => (t.tournamentOdds ?? 0) > TOURNAMENT_STATUS_THRESHOLDS.LOCK && !isLeader(t))
    .sort((a, b) => a.shortName.localeCompare(b.shortName));

  const likelyInTeams = teams
    .filter(t => (t.tournamentOdds ?? 0) > TOURNAMENT_STATUS_THRESHOLDS.SAFE && (t.tournamentOdds ?? 0) <= TOURNAMENT_STATUS_THRESHOLDS.LOCK && !isLeader(t))
    .sort((a, b) => (b.tournamentOdds ?? 0) - (a.tournamentOdds ?? 0));

  const bubbleTeams = teams
    .filter(t => (t.tournamentOdds ?? 0) > TOURNAMENT_STATUS_THRESHOLDS.BUBBLE && (t.tournamentOdds ?? 0) <= TOURNAMENT_STATUS_THRESHOLDS.SAFE && !isLeader(t))
    .sort((a, b) => (b.tournamentOdds ?? 0) - (a.tournamentOdds ?? 0));

  const locks = locksTeams.length;
  const likelyIn = likelyInTeams.length;
  const bubble = bubbleTeams.length;

  // Odds buckets aren't seat-constrained, so count bubble teams in the
  // projected (seat-constrained) field rather than subtracting from 76.
  const projectedField = new Set(projection.bracketTeams.map(teamId));
  const bubbleInField = bubbleTeams.filter(t => projectedField.has(teamId(t))).length;

  const hideAutobids = hideSections.includes('autobids');
  const hideLocks = hideSections.includes('locks');
  const hideColumn1 = hideAutobids && hideLocks;

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <div className={`grid grid-cols-1 ${hideColumn1 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
        {/* Column 1 - Autobids and Locks */}
        {!hideColumn1 && (
        <div className="md:border-r border-gray-200">
          {/* Autobids */}
          {!hideAutobids && (
          <div className="bg-white border-b border-gray-200 p-6">
            <div className="text-xs font-medium geist-mono text-gray-500 uppercase mb-1">
              Automatic bids
            </div>
            <div className="text-4xl font-bold text-gray-900 ibm-plex-sans mb-3">
              {autobids}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {autobidTeams.map((team) => {
                const oddsDisplay = team.autoBid ? '100' : (team.tournamentOdds ?? 0).toFixed(0);
                return (
                  <button
                    key={team.espnId || team.slug}
                    onClick={() => onTeamSelect?.(team.slug)}
                    className="hover:opacity-80 transition-opacity cursor-pointer"
                    title={`${team.shortName}: Tournament odds: ${oddsDisplay}%`}
                  >
                    {team.logo && (
                      <img 
                        src={team.logo} 
                        alt={`${team.shortName}: Tournament odds: ${oddsDisplay}%`}
                        className="w-5 h-5 object-contain" 
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          )}

          {/* Locks */}
          {!hideLocks && (
          <div className="bg-white p-6">
            <div className="text-xs font-medium geist-mono text-gray-500 uppercase mb-1">
              Locks
            </div>
            <div className="text-4xl font-bold text-green-700 ibm-plex-sans mb-3">
              {locks}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {locksTeams.map((team) => (
                <button
                  key={team.espnId || team.slug}
                  onClick={() => onTeamSelect?.(team.slug)}
                  className="hover:opacity-80 transition-opacity cursor-pointer"
                  title={`${team.shortName}: Tournament odds: ${(team.tournamentOdds ?? 0).toFixed(0)}%`}
                >
                  {team.logo && (
                    <img 
                      src={team.logo} 
                      alt={`${team.shortName}: Tournament odds: ${(team.tournamentOdds ?? 0).toFixed(0)}%`}
                      className="w-5 h-5 object-contain" 
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
          )}
        </div>
        )}

        {/* Column 2 - Safe for now */}
        <div className="bg-white border-t md:border-t-0 md:border-r border-gray-200 p-6">
          <div className="text-xs font-medium geist-mono text-gray-500 uppercase mb-1">
            Safe for now
          </div>
          <div className="text-4xl font-bold text-green-400 ibm-plex-sans mb-4">
            {likelyIn}
          </div>
          <div className="flex flex-wrap gap-2">
            {likelyInTeams.map(team => (
              <button
                key={team.espnId || team.slug}
                onClick={() => onTeamSelect?.(team.slug)}
                className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-green-400 bg-white hover:bg-gray-50 transition-colors cursor-pointer"
                title={`Tournament odds: ${(team.tournamentOdds ?? 0).toFixed(0)}%`}
              >
                {team.logo && (
                  <img 
                    src={team.logo} 
                    alt={`Tournament odds: ${(team.tournamentOdds ?? 0).toFixed(0)}%`}
                    className="w-4 h-4 object-contain" 
                  />
                )}
                <span className="text-xs font-medium text-gray-900">{team.shortName}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Column 3 - Bubble */}
        <div className="bg-white border-t md:border-t-0 border-gray-200 p-6">
          <div className="text-xs font-medium geist-mono text-gray-500 uppercase mb-1">
            Bubble
          </div>
          <div className="text-4xl font-bold text-yellow-600 ibm-plex-sans">
            {bubble}
          </div>
          <div className="text-xs text-gray-500 geist-mono mb-4">
            {bubbleInField} of {bubble} in the projected field
          </div>
          <div className="flex flex-wrap gap-2">
            {bubbleTeams.map(team => (
              <button
                key={team.espnId || team.slug}
                onClick={() => onTeamSelect?.(team.slug)}
                className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-yellow-500 bg-yellow-50 hover:bg-yellow-100 transition-colors cursor-pointer"
                title={`Tournament odds: ${(team.tournamentOdds ?? 0).toFixed(0)}%`}
              >
                {team.logo && (
                  <img 
                    src={team.logo} 
                    alt={`Tournament odds: ${(team.tournamentOdds ?? 0).toFixed(0)}%`}
                    className="w-4 h-4 object-contain" 
                  />
                )}
                <span className="text-xs font-medium text-gray-900">{team.shortName}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

