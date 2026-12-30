type Props = { title: string; description: string; status?: 'loading' | 'error' };
export function CapabilityCard({ title, description, status }: Props) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        {status === 'loading' && <p role="status">{description}</p>}
        {status === 'error' && <p role="alert">{description}</p>}
        {!status && <p>{description}</p>}
      </div>
    </section>
  );
}
