import { useState } from 'react';

function ApiKeyPanel() {
  const [apiKey, setApiKey] = useState(
    localStorage.getItem('ntdata-decodo-api-key') || ''
  );
  const [message, setMessage] = useState('');

  const handleSave = () => {
    const trimmedApiKey = apiKey.trim();

    localStorage.setItem('ntdata-decodo-api-key', trimmedApiKey);
    setApiKey(trimmedApiKey);
    setMessage('API raktas išsaugotas.');
  };

  return (
    <section className="api-key-section">
      <h2>Decodo API nustatymai</h2>

      <div className="form-group">
        <label>API raktas</label>
        <input
          type="text"
          placeholder="Įveskite Decodo API raktą"
          value={apiKey}
          onChange={(event) => setApiKey(event.target.value)}
        />
      </div>

      <button className="primary-button" onClick={handleSave}>
        Išsaugoti API raktą
      </button>

      {message && <p className="success-text">{message}</p>}
    </section>
  );
}

export default ApiKeyPanel;
