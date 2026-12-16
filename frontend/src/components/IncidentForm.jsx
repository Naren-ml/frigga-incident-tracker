import { useState } from 'react';
import { PlusCircle } from 'lucide-react';

const initialState = {
  title: '',
  service: '',
  environment: 'production',
  severity: 'medium',
  owner: '',
  notes: '',
};

export default function IncidentForm({ onAdd, submitting }) {
  const [form, setForm] = useState(initialState);
  const [localError, setLocalError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.service.trim() || !form.owner.trim()) {
      setLocalError('Title, Service, and Owner are required.');
      return;
    }
    setLocalError('');
    const success = await onAdd(form);
    if (success) setForm(initialState);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
      <h2 className="text-lg font-semibold text-white flex items-center gap-2">
        <PlusCircle className="w-5 h-5 text-indigo-400" />
        Log Deployment / Service Incident
      </h2>

      {localError && (
        <div className="bg-red-950/60 border border-red-700 text-red-200 text-sm px-3 py-2 rounded-lg">
          {localError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Incident Title *</label>
          <input
            type="text"
            placeholder="e.g., Auth service 502 spike after deploy"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Affected Service *</label>
          <input
            type="text"
            placeholder="e.g., payment-gateway-api"
            value={form.service}
            onChange={(e) => setForm({ ...form, service: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Environment</label>
          <select
            value={form.environment}
            onChange={(e) => setForm({ ...form, environment: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="production">Production</option>
            <option value="staging">Staging</option>
            <option value="development">Development</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Severity</label>
          <select
            value={form.severity}
            onChange={(e) => setForm({ ...form, severity: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Assigned Owner *</label>
          <input
            type="text"
            placeholder="e.g., Narendhiran K"
            value={form.owner}
            onChange={(e) => setForm({ ...form, owner: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Runbook / Initial Notes</label>
          <input
            type="text"
            placeholder="Optional rollback or debug context"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium px-4 py-2 rounded-lg transition cursor-pointer"
      >
        {submitting ? 'Logging...' : 'Create Incident'}
      </button>
    </form>
  );
}
