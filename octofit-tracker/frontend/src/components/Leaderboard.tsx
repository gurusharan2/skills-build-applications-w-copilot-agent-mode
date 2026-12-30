import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then(({ leaderboard }) => setLeaderboard(leaderboard))
      .catch(() => setError(true));
  }, []);

  if (error) return <CapabilityCard title="Leaderboard" description="Unable to load leaderboard." status="error" />;
  if (leaderboard === null) return <CapabilityCard title="Leaderboard" description="Loading leaderboard..." status="loading" />;
  if (leaderboard.length === 0) return <CapabilityCard title="Leaderboard" description="No leaderboard rankings yet." />;

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Leaderboard</h2>
        <ol>
          {leaderboard.map((entry) => (
            <li key={`${entry.rank}-${entry.teamName}`}>
              {entry.teamName}: {entry.totalPoints} points
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
