import ChartsPanel from '../components/ChartsPanel';

function ChartsPage({ listings }) {
  return (
    <div className="page-section">
      <h2>Grafikai</h2>
      <ChartsPanel listings={listings} />
    </div>
  );
}

export default ChartsPage;
