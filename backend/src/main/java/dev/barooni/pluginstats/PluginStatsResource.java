package dev.barooni.pluginstats;

import dev.barooni.pluginstats.dto.PluginStats;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import org.eclipse.microprofile.openapi.annotations.Operation;
import org.eclipse.microprofile.openapi.annotations.media.Content;
import org.eclipse.microprofile.openapi.annotations.media.Schema;
import org.eclipse.microprofile.openapi.annotations.responses.APIResponse;
import org.eclipse.microprofile.openapi.annotations.tags.Tag;

/** Endpoints for the public numbers of the Capacitor Calendar plugin. */
@Path("/api/v1/plugin-stats")
@Produces(MediaType.APPLICATION_JSON)
@Tag(
    description = "Endpoints for the public numbers of the Capacitor Calendar plugin.",
    name = "Plugin")
public interface PluginStatsResource {

  /**
   * Gives the newest known numbers. It never waits for npm or GitHub.
   *
   * @return 200 with the numbers; a number that is not known is null
   */
  @GET
  @Operation(summary = "Get the npm downloads and GitHub stars of Capacitor Calendar")
  @APIResponse(
      responseCode = "200",
      description = "The newest known numbers. A number that is not known is null.",
      content = @Content(schema = @Schema(implementation = PluginStats.class)))
  Response getPluginStats();
}
