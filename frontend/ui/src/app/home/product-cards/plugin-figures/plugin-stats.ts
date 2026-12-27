export type PluginStats = Readonly<{
  monthlyDownloads: number | null;
  stars: number | null;
}>;

// Zero says nothing good about the plugin and is most likely an error of
// the source, so it counts as unknown.
function countOrNull(value: unknown): number | null {
  return typeof value === 'number' && value > 0 ? value : null;
}

/** Reads the server's answer. Anything that is not a count becomes null. */
export function parsePluginStats(answer: unknown): PluginStats {
  const stats = (answer ?? {}) as Partial<Record<keyof PluginStats, unknown>>;

  return {
    monthlyDownloads: countOrNull(stats.monthlyDownloads),
    stars: countOrNull(stats.stars),
  };
}
