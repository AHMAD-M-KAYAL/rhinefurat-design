function normalizeAfterProgress(source) {
  if (Array.isArray(source)) {
    return source;
  }

  return Object.keys(source || {})
    .sort((a, b) => Number(a) - Number(b))
    .map((key) => source[key]);
}

export function normalizeServiceShow(response) {
  const data = response.data;

  return {
    title: data.title,
    description: data.description,
    how_work: Array.isArray(data.how_work) ? data.how_work : [],
    after_progress: normalizeAfterProgress(data.after_progress),
  };
}
