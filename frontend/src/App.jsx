import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Search,
  Server,
  Trash2,
} from 'lucide-react';
import IncidentForm from './components/IncidentForm';
import {
  createIncident,
  deleteIncident,
  getIncidents,
  updateIncident,
} from './services/api';

const statusStyles = {
  open: 'bg-rose-500/10 text-rose-300 ring-rose-500/20',
  investigating: 'bg-amber-500/10 text-amber-300 ring-amber-500/20',
  resolved: 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/20',
};

const severityStyles = {
  low: 'text-slate-400',
  medium: 'text-sky-300',
  high: 'text-orange-300',
  critical: 'text-rose-300',
};

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'Something went wrong while contacting the server.'
  );
}

function App() {
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [environmentFilter, setEnvironmentFilter] = useState('all');

  const loadIncidents = async () => {
    setLoading(true);
    try {
      const response = await getIncidents();
      setIncidents(response.data.data);
      setError('');
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    getIncidents()
      .then((response) => {
        if (!cancelled) {
          setIncidents(response.data.data);
          setError('');
        }
      })
      .catch((requestError) => {
        if (!cancelled) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddIncident = async (incident) => {
    setSubmitting(true);
    setError('');
    try {
      const response = await createIncident(incident);
      setIncidents((current) => [response.data.data, ...current]);
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (incident, status) => {
    setError('');
    try {
      const response = await updateIncident(incident._id, { status });
      setIncidents((current) =>
        current.map((item) =>
          item._id === incident._id ? response.data.data : item
        )
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  const handleDelete = async (incident) => {
    setError('');
    try {
      await deleteIncident(incident._id);
      setIncidents((current) =>
        current.filter((item) => item._id !== incident._id)
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  const visibleIncidents = useMemo(() => {
    const term = search.trim().toLowerCase();
    return incidents.filter((incident) => {
      const matchesSearch =
        !term ||
        [incident.title, incident.service, incident.owner].some((value) =>
          value.toLowerCase().includes(term)
        );
      const matchesStatus =
        statusFilter === 'all' || incident.status === statusFilter;
      const matchesEnvironment =
        environmentFilter === 'all' ||
        incident.environment === environmentFilter;
      return matchesSearch && matchesStatus && matchesEnvironment;
    });
  }, [incidents, search, statusFilter, environmentFilter]);

  const openCount = incidents.filter(
    (incident) => incident.status === 'open'
  ).length;
  const investigatingCount = incidents.filter(
    (incident) => incident.status === 'investigating'
  ).length;
  const resolvedCount = incidents.filter(
    (incident) => incident.status === 'resolved'
  ).length;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/90">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-5 py-5">
          <div className="rounded-xl bg-indigo-500/15 p-2.5 text-indigo-300">
            <Activity className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">
              Frigga
            </p>
            <h1 className="text-xl font-semibold text-white">
              Incident Tracker
            </h1>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8">
        <section>
          <p className="text-sm text-slate-400">
            Monitor service health and keep incident response moving.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <SummaryCard
              label="Open"
              value={openCount}
              icon={AlertTriangle}
              color="text-rose-300"
            />
            <SummaryCard
              label="Investigating"
              value={investigatingCount}
              icon={Clock3}
              color="text-amber-300"
            />
            <SummaryCard
              label="Resolved"
              value={resolvedCount}
              icon={CheckCircle2}
              color="text-emerald-300"
            />
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-4 rounded-lg border border-rose-900 bg-rose-950/50 px-4 py-3 text-sm text-rose-200"
          >
            <p>{error}</p>
            <button
              type="button"
              onClick={loadIncidents}
              className="shrink-0 font-medium text-rose-100 underline"
            >
              Retry
            </button>
          </div>
        )}

        <IncidentForm onAdd={handleAddIncident} submitting={submitting} />

        <section className="space-y-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Recent incidents
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {visibleIncidents.length} of {incidents.length} incidents
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search incidents"
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-500 sm:w-56"
                />
              </label>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="all">All statuses</option>
                <option value="open">Open</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
              </select>
              <select
                aria-label="Filter by environment"
                value={environmentFilter}
                onChange={(event) =>
                  setEnvironmentFilter(event.target.value)
                }
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
              >
                <option value="all">All environments</option>
                <option value="production">Production</option>
                <option value="staging">Staging</option>
                <option value="development">Development</option>
              </select>
              <button
                type="button"
                onClick={loadIncidents}
                aria-label="Refresh incidents"
                className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-300 hover:border-slate-600 hover:text-white"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
            {loading ? (
              <p className="px-5 py-10 text-center text-sm text-slate-400">
                Loading incidents...
              </p>
            ) : visibleIncidents.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <Server className="mx-auto h-8 w-8 text-slate-600" />
                <p className="mt-3 font-medium text-slate-200">
                  {incidents.length
                    ? 'No incidents match these filters'
                    : 'No incidents yet'}
                </p>
                <p className="mt-1 text-sm text-slate-400">
                  {incidents.length
                    ? 'Try another search or filter.'
                    : 'Use the form above to log your first incident.'}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-800">
                {visibleIncidents.map((incident) => (
                  <li
                    key={incident._id}
                    className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-medium text-white">
                          {incident.title}
                        </h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs capitalize ring-1 ring-inset ${
                            statusStyles[incident.status] || statusStyles.open
                          }`}
                        >
                          {incident.status}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-slate-400">
                        {incident.service} · {incident.environment} · Owner:{' '}
                        {incident.owner}
                      </p>
                      {incident.notes && (
                        <p className="mt-2 text-sm text-slate-500">
                          {incident.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span
                        className={`text-xs font-semibold uppercase ${
                          severityStyles[incident.severity] ||
                          severityStyles.medium
                        }`}
                      >
                        {incident.severity}
                      </span>
                      <select
                        aria-label={`Update status for ${incident.title}`}
                        value={incident.status}
                        onChange={(event) =>
                          handleStatusChange(incident, event.target.value)
                        }
                        className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                      >
                        <option value="open">Open</option>
                        <option value="investigating">Investigating</option>
                        <option value="resolved">Resolved</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDelete(incident)}
                        aria-label={`Delete ${incident.title}`}
                        className="rounded-lg p-2 text-slate-500 hover:bg-rose-500/10 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function SummaryCard({ label, value, icon: Icon, color }) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 p-4">
      <div>
        <p className="text-sm text-slate-400">{label}</p>
        <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
      </div>
      <Icon className={`h-5 w-5 ${color}`} />
    </div>
  );
}

export default App;
