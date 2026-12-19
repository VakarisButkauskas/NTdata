import { useEffect } from 'react';
import { buildPriceChanges, formatPercent, getTotalPriceChange } from '../utils/priceHistory';
import PriceChangeBadge from './PriceChangeBadge';

function formatDate(value) {
  return new Date(value).toLocaleDateString('lt-LT');
}

function PriceHistoryPanel({ listing, onClose }) {
  const priceChanges = buildPriceChanges(listing.priceHistory);
  const totalChange = getTotalPriceChange(listing.priceHistory);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section
        className="modal"
        role="dialog"
        aria-modal="true"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="comparison-header">
          <h2>Kainos istorija: {listing.title}</h2>
          <button className="secondary-button" onClick={onClose}>
            Uždaryti
          </button>
        </div>

        {priceChanges.length === 0 ? (
          <p>Šiam skelbimui kainos istorijos nėra.</p>
        ) : (
          <>
            <p>
              Rajonas: {listing.district}. Pirmą kartą matyta:{' '}
              {formatDate(priceChanges[0].date)}. Pokytis nuo pirmos kainos:{' '}
              {formatPercent(totalChange)}
            </p>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Kaina</th>
                    <th>Kaina / m²</th>
                    <th>Pokytis nuo ankstesnės</th>
                    <th>Pokytis nuo pirmos</th>
                  </tr>
                </thead>
                <tbody>
                  {priceChanges.map((entry) => (
                    <tr key={entry.date}>
                      <td>{formatDate(entry.date)}</td>
                      <td>{entry.price} €</td>
                      <td>{entry.pricePerSqm} €</td>
                      <td>
                        <PriceChangeBadge value={entry.changeFromPrevious} />
                      </td>
                      <td>
                        <PriceChangeBadge value={entry.changeFromFirst} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default PriceHistoryPanel;
