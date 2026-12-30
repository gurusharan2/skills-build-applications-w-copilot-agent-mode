import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = {
  type: string;
  minutes: number;
  points: number;
};

export default function Activities() {
  const [activities, setActivities] = useState<Activity[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    getJson<{ activities: Activity[] }>('/api/activities')
      .then(({ activities }) => setActivities(activities))
      .catch(() => setError(true));
  }, []);

  if (error) return <CapabilityCard title="Activities" description="Unable to load activities." status="error" />;
  if (activities === null) return <CapabilityCard title="Activities" description="Loading activities..." status="loading" />;
  if (activities.length === 0) return <CapabilityCard title="Activities" description="No activities yet." />;

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Activities</h2>
        <ul>
          {activities.map((activity, index) => (
            <li key={`${activity.type}-${index}`}>
              {activity.type}: {activity.minutes} minutes, {activity.points} points
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
