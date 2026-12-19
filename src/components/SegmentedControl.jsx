function SegmentedControl({ options, value, onChange, disabled = false }) {
  return (
    <div className="segmented">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          disabled={disabled}
          className={option.value === value ? 'segmented-option segmented-option--active' : 'segmented-option'}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default SegmentedControl;
