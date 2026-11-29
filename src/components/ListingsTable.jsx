function ListingsTable({ filteredListings, selectedListings, onToggleSelect }) {
  return (
    <section className="content">
      <h2>Skelbimų sąrašas</h2>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Pasirinkti</th>
              <th>Pavadinimas / adresas</th>
              <th>Šaltinis</th>
              <th>Miestas</th>
              <th>Rajonas</th>
              <th>Tipas</th>
              <th>Kambariai</th>
              <th>Aukštas</th>
              <th>Statybos metai</th>
              <th>Kaina</th>
              <th>Plotas</th>
              <th>Kaina / m²</th>
              <th>Nuoroda</th>
            </tr>
          </thead>

          <tbody>
            {filteredListings.length > 0 ? (
              filteredListings.map((listing) => {
                const isSelected = selectedListings.some(
                  (item) => item.id === listing.id
                );

                return (
                  <tr key={listing.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelect(listing)}
                      />
                    </td>
                    <td>{listing.title}</td>
                    <td>{listing.source || '-'}</td>
                    <td>{listing.city}</td>
                    <td>{listing.district}</td>
                    <td>{listing.type}</td>
                    <td>{listing.rooms || '-'}</td>
                    <td>
                     {listing.floor && listing.totalFloors
                      ? `${listing.floor}/${listing.totalFloors}`
                        : listing.floor || '-'}
                    </td>
                    <td>{listing.buildYear || '-'}</td>
                    <td>{listing.price} €</td>
                    <td>{listing.area} m²</td>
                    <td>{Math.round(listing.price / listing.area)} €</td>
                    <td>
                      {listing.url ? (
                        <a
                          href={listing.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Atidaryti
                        </a>
                      ) : (
                        '-'
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="13">Pagal pasirinktus filtrus įrašų nerasta.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ListingsTable;
