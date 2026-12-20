import { useState } from "react";
import {
  CUSTOM_STATUS_VALUE,
  PRESET_STATUSES,
  isPresetStatus,
} from "../constants/statuses";

export default function StatusSelector({ value, onChange, disabled = false }) {
  const [isCustomMode, setIsCustomMode] = useState(
    () => Boolean(value) && !isPresetStatus(value)
  );

  const selectValue = isCustomMode ? CUSTOM_STATUS_VALUE : value || "Applied";

  const handleSelectChange = (e) => {
    const selected = e.target.value;
    if (selected === CUSTOM_STATUS_VALUE) {
      setIsCustomMode(true);
      if (isPresetStatus(value)) {
        onChange("");
      }
    } else {
      setIsCustomMode(false);
      onChange(selected);
    }
  };

  return (
    <div className="status-selector">
      <select
        value={selectValue}
        onChange={handleSelectChange}
        disabled={disabled}
        className="input"
      >
        {PRESET_STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
        <option value={CUSTOM_STATUS_VALUE}>Custom status...</option>
      </select>

      {isCustomMode && (
        <input
          type="text"
          className="input"
          placeholder="Enter custom status"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          required
        />
      )}
    </div>
  );
}
