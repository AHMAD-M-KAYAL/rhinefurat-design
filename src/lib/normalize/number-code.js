export function normalizeNumberCodes(response) {
  const items = response.data.data;
  return items.map((item) => ({
    id: item.id,
    name: item.name,
    code: item.code,
    dialCode: item.dial_code,
  }));
}
