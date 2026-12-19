import { useState } from 'react';
import { formatArea } from '../utils/formatArea';
import { hasBuildingDetails, hasFloor } from '../utils/listingFields';
import { getTotalPriceChange } from '../utils/priceHistory';
import PriceChangeBadge from './PriceChangeBadge';
import SegmentedControl from './SegmentedControl';

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100].map((size) => ({ value: size, label: String(size) }));

function getSortValue(listing, key) {
  switch (key) {
    case 'title':
      return listing.title || '';
    case 'source':
      return listing.source || '';
    case 'city':
      return listing.city || '';
    case 'district':
      return listing.district || '';
    case 'type':
      return listing.type || '';
    case 'rooms':
      return listing.rooms || null;
    case 'floor':
      return listing.floor ?? null;
    case 'buildYear':
      return listing.buildYear ?? null;
    case 'price':
      return listing.price;
    case 'change':
      return getTotalPriceChange(listing.priceHistory);
    case 'area':
      return listing.area;
    case 'pricePerSqm':
      return listing.price / listing.area;
    default:
      return null;
  }
}

function compareListings(a, b, key, direction) {
  const valueA = getSortValue(a, key);
  const valueB = getSortValue(b, key);

  if (valueA === null || valueA === undefined) {
    return valueB === null || valueB === undefined ? 0 : 1;
  }

  if (valueB === null || valueB === undefined) {
    return -1;
  }

  const result = typeof valueA === 'string'
    ? valueA.localeCompare(valueB, 'lt')
    : valueA - valueB;

  return direction === 'asc' ? result : -result;
}

function SortableHeader({ label, sortKey, sortKeys, onSort }) {
  const index = sortKeys.findIndex((item) => item.key === sortKey);
  const item = sortKeys[index];
  const arrow = item ? (item.direction === 'asc' ? '▲' : '▼') : '';
  const priority = item && sortKeys.length > 1 ? ` ${index + 1}` : '';

  return (
    <th className="sortable-header" onClick={() => onSort(sortKey)}>
      {label}
      {item ? ` ${arrow}${priority}` : ''}
    </th>
  );
}

function ListingsTable({ filteredListings, onShowHistory }) {
  const [sortKeys, setSortKeys] = useState([]);
  const [pageSize, setPageSize] = useState(20);
  const [page, setPage] = useState(1);
  const handlePageSizeChange = (size) => {
    setPageSize(size);
    setPage(1);
  };
  const handleSort = (key) => {
    setPage(1);
    setSortKeys((current) => {
      const existing = current.find((item) => item.key === key);

      if (!existing) {
        return [...current, { key, direction: 'asc' }];
      }

      if (existing.direction === 'asc') {
        return current.map((item) => (item.key === key ? { key, direction: 'desc' } : item));
      }

      return current.filter((item) => item.key !== key);
    });
  };
  const visibleListings =
    sortKeys.length > 0
      ? [...filteredListings].sort((a, b) => {
          for (const { key, direction } of sortKeys) {
            const result = compareListings(a, b, key, direction);

            if (result !== 0) {
              return result;
            }
          }

          return 0;
        })
      : filteredListings;
  const totalPages = Math.max(1, Math.ceil(visibleListings.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageListings = visibleListings.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const showBuildingDetails =
    filteredListings.length === 0 || filteredListings.some(hasBuildingDetails);
  const showFloor =
    filteredListings.length === 0 || filteredListings.some(hasFloor);

  return (
    <section className="content">
      <h2>Skelbimų sąrašas</h2>

      <div className="table-toolbar">
        <span className="filter-label">Rodyti po</span>
        <SegmentedControl options={PAGE_SIZE_OPTIONS} value={pageSize} onChange={handlePageSizeChange} />
      </div>

      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <SortableHeader label="Pavadinimas / adresas" sortKey="title" sortKeys={sortKeys} onSort={handleSort} />
              <SortableHeader label="Šaltinis" sortKey="source" sortKeys={sortKeys} onSort={handleSort} />
              <SortableHeader label="Miestas" sortKey="city" sortKeys={sortKeys} onSort={handleSort} />
              <SortableHeader label="Rajonas" sortKey="district" sortKeys={sortKeys} onSort={handleSort} />
              <SortableHeader label="Tipas" sortKey="type" sortKeys={sortKeys} onSort={handleSort} />
              {showBuildingDetails && <SortableHeader label="Kambariai" sortKey="rooms" sortKeys={sortKeys} onSort={handleSort} />}
              {showFloor && <SortableHeader label="Aukštas" sortKey="floor" sortKeys={sortKeys} onSort={handleSort} />}
              {showBuildingDetails && <SortableHeader label="Statybos metai" sortKey="buildYear" sortKeys={sortKeys} onSort={handleSort} />}
              <SortableHeader label="Kaina" sortKey="price" sortKeys={sortKeys} onSort={handleSort} />
              <SortableHeader label="Pokytis" sortKey="change" sortKeys={sortKeys} onSort={handleSort} />
              <SortableHeader label="Plotas" sortKey="area" sortKeys={sortKeys} onSort={handleSort} />
              <SortableHeader label="Kaina / m²" sortKey="pricePerSqm" sortKeys={sortKeys} onSort={handleSort} />
              <th>Nuoroda</th>
              <th>Istorija</th>
            </tr>
          </thead>

          <tbody>
            {pageListings.length > 0 ? (
              pageListings.map((listing) => {
                return (
                  <tr key={listing.id}>
                    <td>{listing.title}</td>
                    <td>{listing.source || '-'}</td>
                    <td>{listing.city}</td>
                    <td>{listing.district}</td>
                    <td>{listing.type}</td>
                    {showBuildingDetails && (
                      <td>{hasBuildingDetails(listing) ? listing.rooms || '-' : ''}</td>
                    )}
                    {showFloor && (
                      <td>
                        {!hasFloor(listing) ? '' : listing.floor && listing.totalFloors
                          ? `${listing.floor}/${listing.totalFloors}`
                          : listing.floor || '-'}
                      </td>
                    )}
                    {showBuildingDetails && (
                      <td>{hasBuildingDetails(listing) ? listing.buildYear || '-' : ''}</td>
                    )}
                    <td>{listing.price} €</td>
                    <td>
                      <PriceChangeBadge value={getTotalPriceChange(listing.priceHistory)} compact />
                    </td>
                    <td>{formatArea(listing)}</td>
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
                    <td>
                      <button
                        type="button"
                        className="secondary-button table-action-button"
                        onClick={() => onShowHistory(listing)}
                      >
                        Istorija
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="14">Pagal pasirinktus filtrus įrašų nerasta.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="table-pagination">
        <button type="button" className="secondary-button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
          ‹
        </button>
        <span>Puslapis {currentPage} iš {totalPages}</span>
        <button type="button" className="secondary-button" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>
          ›
        </button>
      </div>
    </section>
  );
}

export default ListingsTable;
