import { Config } from "../types";

type ConfigPanelProps = {
  configDraft: Config;
  loading: boolean;
  onChange: (config: Config) => void;
  onSave: () => void;
  onReset: () => void;
  onRefresh: () => void;
};

export function ConfigPanel({ configDraft, loading, onChange, onSave, onReset, onRefresh }: ConfigPanelProps) {
  return (
    <section className="panel config-card">
      <div className="dataset-header">
        <div>
          <h2 className="section-title">API Settings</h2>
          <p className="section-copy">Adjust the backend URL or the Basic auth credentials used for write operations.</p>
        </div>
        <div className="toolbar">
          <button className="ghost" onClick={onReset} type="button">
            Reset defaults
          </button>
          <button className="ghost" onClick={onRefresh} type="button" disabled={loading}>
            {loading ? "Refreshing..." : "Refresh everything"}
          </button>
        </div>
      </div>
      <div className="config-row">
        <label>
          Backend URL
          <input value={configDraft.baseUrl} onChange={(e) => onChange({ ...configDraft, baseUrl: e.target.value })} />
        </label>
        <label>
          Username
          <input value={configDraft.username} onChange={(e) => onChange({ ...configDraft, username: e.target.value })} />
        </label>
        <label>
          Password
          <input
            type="password"
            value={configDraft.password}
            onChange={(e) => onChange({ ...configDraft, password: e.target.value })}
          />
        </label>
        <div className="stack">
          <span className="note">
            The backend already allows browser calls from <code>localhost:5173</code>.
          </span>
          <button className="primary" onClick={onSave} type="button">
            Apply connection
          </button>
        </div>
      </div>
    </section>
  );
}
