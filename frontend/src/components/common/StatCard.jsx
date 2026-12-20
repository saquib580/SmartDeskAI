
function StatCard({ title, value, change, icon: Icon, color }) {
  return (
    <article className={`stat-card stat-card-${color}`}>

      <div className="stat-card-top">
        <div className={`stat-card-icon ${color}`}>
          <Icon size={21} strokeWidth={2} />
        </div>

        <span className="stat-card-indicator">
          <span />
          Live
        </span>
      </div>

      <div className="stat-card-content">
        <p className="stat-card-title">{title}</p>

        <h2>{value}</h2>

        <span className="stat-card-change">
          {change}
        </span>
      </div>

    </article>
  );
}

export default StatCard;
