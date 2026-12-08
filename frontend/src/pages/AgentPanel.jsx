export default function AgentPanel() {
  return (
    <div className="container">
      <div className="card">
        <h2 style={{ marginBottom: '10px' }}>Agent Operations Panel</h2>
        <p style={{ color: '#475569', marginBottom: '16px' }}>
          Authorized Delivery Agent workspace for sequential parcel status progression and hub operational updates.
        </p>

        <div
          style={{
            background: '#f8fafc',
            border: '1px dashed #94a3b8',
            borderRadius: '8px',
            padding: '16px',
          }}
        >
          <h3 style={{ marginBottom: '8px' }}>Parcel Status Update Queue (Placeholder)</h3>
          <p style={{ fontSize: '0.92rem', color: '#334155' }}>
            Supported transition workflow: <strong>booked → in-transit → out-for-delivery → delivered</strong>
          </p>
          <p style={{ fontSize: '0.88rem', color: '#64748b', marginTop: '6px' }}>
            Agent endpoints ready: <code>PATCH /api/v1/parcels/:id/status</code> and{' '}
            <code>PATCH /api/v1/hubs/:id</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
