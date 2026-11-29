const comparisonRows = [
  { label: 'Šaltinis', getValue: (listing) => listing.source || '-' },
  { label: 'Miestas', getValue: (listing) => listing.city },
  { label: 'Rajonas', getValue: (listing) => listing.district },
  { label: 'Tipas', getValue: (listing) => listing.type },
  { label: 'Kambariai', getValue: (listing) => listing.rooms || '-' },
  {
    label: 'Aukštas',
    getValue: (listing) =>
      listing.floor && listing.totalFloors
        ? `${listing.floor}/${listing.totalFloors}`
        : listing.floor || '-'
  },
  { label: 'Statybos metai', getValue: (listing) => listing.buildYear || '-' },
  { label: 'Kaina', getValue: (listing) => `${listing.price} €` },
  { label: 'Plotas', getValue: (listing) => `${listing.area} m²` },
  {
    label: 'Kaina / m²',
    getValue: (listing) => `${Math.round(listing.price / listing.area)} €`
  }
];

function ComparisonPanel({ selectedListings, onRemoveListing, onClearSelection }) {
  if (selectedListings.length === 0) {
    return (
      <section className="comparison-section">
        <div className="empty-comparison">
          Pažymėk skelbimus lentelėje „Skelbimai“ (iki 3), kad juos palygintum.
        </div>
      </section>
    );
  }

  return (
    <section className="comparison-section">
      <div className="comparison-header">
        <p>Pasirinkta skelbimų: {selectedListings.length} iš 3</p>

        <button className="secondary-button" onClick={onClearSelection}>
          Išvalyti palyginimą
        </button>
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Parametras</th>
              {selectedListings.map((listing) => (
                <th key={listing.id}>
                  <div>{listing.title}</div>
                  <button
                    className="remove-button"
                    onClick={() => onRemoveListing(listing.id)}
                  >
                    Pašalinti
                  </button>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {comparisonRows.map((row) => (
              <tr key={row.label}>
                <td>{row.label}</td>
                {selectedListings.map((listing) => (
                  <td key={listing.id}>{row.getValue(listing)}</td>
                ))}
              </tr>
            ))}

            <tr>
              <td>Nuoroda</td>
              {selectedListings.map((listing) => (
                <td key={listing.id}>
                  {listing.url ? (
                    <a href={listing.url} target="_blank" rel="noreferrer">
                      Atidaryti
                    </a>
                  ) : (
                    '-'
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ComparisonPanel;