import InsightsPanel from '../components/InsightsPanel';

function InsightsPage(props) {
  return (
    <div className="page-section">
      <h2>Įžvalgos</h2>
      <InsightsPanel {...props} />
    </div>
  );
}

export default InsightsPage;
