import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = {
  title: string;
  reason?: string;
};

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<WorkoutSuggestion[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    getJson<{ suggestions: WorkoutSuggestion[] }>('/api/workouts/suggestions/mona%40example.com')
      .then(({ suggestions }) => setSuggestions(suggestions))
      .catch(() => setError(true));
  }, []);

  if (error) return <CapabilityCard title="Workout suggestions" description="Unable to load workout suggestions." status="error" />;
  if (suggestions === null) return <CapabilityCard title="Workout suggestions" description="Loading workout suggestions..." status="loading" />;
  if (suggestions.length === 0) return <CapabilityCard title="Workout suggestions" description="No workout suggestions yet." />;

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Workout suggestions</h2>
        <ul>
          {suggestions.map((suggestion, index) => (
            <li key={`${suggestion.title}-${index}`}>
              {suggestion.title}
              {suggestion.reason ? `: ${suggestion.reason}` : ''}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
