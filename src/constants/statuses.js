export const PRESET_STATUSES = [
  "Applied",
  "Shortlisted for Technical Round",
  "Shortlisted for the Interview",
];

export const CUSTOM_STATUS_VALUE = "__custom__";

export function isPresetStatus(status) {
  return PRESET_STATUSES.includes(status);
}
