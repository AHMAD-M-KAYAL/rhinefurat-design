export function normalizeMeetingDuration(response) {
  return response.data.map((item) => ({
    value: item.value,
    label: item.label,
  }));
}
