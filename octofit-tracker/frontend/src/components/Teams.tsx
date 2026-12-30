import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = {
  name: string;
  members?: string[];
};

export default function Teams() {
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then(({ teams }) => setTeams(teams))
      .catch(() => setError(true));
  }, []);

  if (error) return <CapabilityCard title="Teams" description="Unable to load teams." status="error" />;
  if (teams === null) return <CapabilityCard title="Teams" description="Loading teams..." status="loading" />;
  if (teams.length === 0) return <CapabilityCard title="Teams" description="No teams yet." />;

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Teams</h2>
        <ul>
          {teams.map((team, index) => (
            <li key={`${team.name}-${index}`}>
              {team.name}
              {team.members?.length ? ` (${team.members.join(', ')})` : ''}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
