package dev.barooni.pluginstats.source;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import org.eclipse.microprofile.rest.client.inject.RegisterRestClient;

/** REST client for the public npm download counts. */
@Path("/downloads/point")
@RegisterRestClient(configKey = "npm-downloads")
@Produces(MediaType.APPLICATION_JSON)
public interface NpmDownloadsClient {

  /**
   * Gets the downloads of the plugin in the last 30 days.
   *
   * @return the download count
   */
  @GET
  @Path("/last-month/@ebarooni/capacitor-calendar")
  Downloads lastMonth();

  /** The part of the npm answer that the site uses. */
  @JsonIgnoreProperties(ignoreUnknown = true)
  record Downloads(Long downloads) {}
}
