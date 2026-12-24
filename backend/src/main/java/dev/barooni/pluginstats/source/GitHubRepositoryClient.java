package dev.barooni.pluginstats.source;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import org.eclipse.microprofile.rest.client.annotation.ClientHeaderParam;
import org.eclipse.microprofile.rest.client.inject.RegisterRestClient;

/** REST client for the public GitHub repository of the plugin. */
@Path("/repos/ebarooni/capacitor-calendar")
@RegisterRestClient(configKey = "github-repository")
@Produces("application/vnd.github+json")
// GitHub refuses requests without a user agent.
@ClientHeaderParam(name = "User-Agent", value = "webfolio")
public interface GitHubRepositoryClient {

  /**
   * Gets the repository.
   *
   * @return the repository
   */
  @GET
  Repository repository();

  /** The part of the GitHub answer that the site uses. */
  @JsonIgnoreProperties(ignoreUnknown = true)
  record Repository(@JsonProperty("stargazers_count") Long stars) {}
}
