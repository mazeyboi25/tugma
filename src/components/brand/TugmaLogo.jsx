import "./TugmaLogo.css";

function TugmaLogo({ compact = false }) {
  return (
    <div className="tugma-logo">
      <div className="tugma-logo__mark" aria-hidden="true">
        <span />
        <span />
      </div>

      {!compact && <span className="tugma-logo__word">tugma</span>}
    </div>
  );
}

export default TugmaLogo;