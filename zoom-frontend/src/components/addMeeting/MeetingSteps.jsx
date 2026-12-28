const MeetingSteps = ({ steps, current, onChange }) => (
  <div className="nc-steps" role="tablist">
    {steps.map((tab) => {
      const active = Number(current) === tab.id;
      const done = Number(current) > tab.id;
      return (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active}
          onClick={() => onChange(tab.id)}
          className={`nc-step${active ? " on" : ""}${done ? " done" : ""}`}
        >
          <span className="nc-step-num">{done ? "✓" : tab.id}</span>
          {tab.label}
        </button>
      );
    })}
  </div>
);

export default MeetingSteps;
