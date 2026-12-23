package dev.barooni.pluginstats.dto;

import org.eclipse.microprofile.openapi.annotations.media.Schema;

/** The public numbers of the Capacitor Calendar plugin. */
@Schema(name = "PluginStats")
public record PluginStats(
    @Schema(description = "npm downloads in the last 30 days, or null when not known.")
        Long monthlyDownloads,
    @Schema(description = "GitHub stars, or null when not known.") Long stars) {}
