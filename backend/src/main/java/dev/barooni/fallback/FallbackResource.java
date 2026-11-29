package dev.barooni.fallback;

import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.PathParam;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.EntityTag;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Request;
import jakarta.ws.rs.core.Response;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;
import org.eclipse.microprofile.openapi.annotations.Operation;

/** Catch all endpoint used to support Angular SPA routing. */
@Path("/")
public class FallbackResource {

  /** An unknown address under the REST API is never a page of the app. */
  private static final String API_PREFIX = "api/";

  private static final String RESOURCE_ROOT = "META-INF/resources/";

  /**
   * The client-rendered app shell. The Angular build gives it this name when it also prerenders
   * pages. Older builds without prerendered pages name it "index.html".
   */
  private static final String[] APP_SHELLS = {"index.csr.html", "index.html"};

  /** The name of the app shell when the build prerenders the pages. */
  private static final String PRERENDER_SHELL = "index.csr.html";

  /**
   * App routes that the build does not prerender, because they depend on the visitor. All other
   * pages are prerendered in every language, so an address without a prerendered page does not
   * exist.
   */
  private static final Set<String> CLIENT_ROUTES = Set.of("access-denied");

  /**
   * A last path segment with a file extension asks for a file, for example "/profile.jpeg". The app
   * routes have no extensions, so such a file does not exist.
   */
  private static final Pattern FILE_PATH = Pattern.compile("(^|.*/)[^/]*\\.[A-Za-z0-9]+$");

  /**
   * Only lowercase route segments can have a prerendered page. This also keeps "..", "//" and other
   * unusual paths away from the class path lookup.
   */
  private static final Pattern PAGE_PATH = Pattern.compile("[a-z0-9-]+(/[a-z0-9-]+)*");

  /**
   * A page names the hashed script and style files of the build that made it. After a deploy those
   * files are gone, so a page from the browser cache loads no app: the theme button and the menus
   * do nothing until a reload. The browser may keep a page, but must ask the server before it shows
   * it again.
   */
  static final String PAGE_CACHE_CONTROL = "no-cache";

  /**
   * The server compresses pages for clients that accept it ({@code
   * quarkus.http.enable-compression}). This header tells caches that the encoding depends on the
   * "Accept-Encoding" request header.
   */
  static final String PAGE_VARY = HttpHeaders.ACCEPT_ENCODING;

  /**
   * The pages of this build with their entity tags, by resource name. The pages are part of the
   * build and do not change while the app runs. Only pages that exist are kept, so that requests
   * for made-up addresses cannot fill the map.
   */
  private final Map<String, Page> pages = new ConcurrentHashMap<>();

  /**
   * A page and its entity tag. With the tag, the browser and search engine crawlers check a cached
   * page with a small "304 Not Modified" answer instead of loading it again.
   *
   * @param body the HTML
   * @param tag the entity tag, a hash of the HTML
   * @param contentSecurityPolicy the Content-Security-Policy header, see {@link
   *     ContentSecurityPolicy}
   */
  private record Page(byte[] body, EntityTag tag, String contentSecurityPolicy) {}

  /** The name of the Content-Security-Policy header. JAX-RS has no constant for it. */
  static final String CONTENT_SECURITY_POLICY = "Content-Security-Policy";

  /**
   * Handles all GET requests that were not matched by a more specific route. A route that the
   * Angular build prerendered gets its own HTML, so that search engines read the full page. The
   * build prerenders every public page in every language ("/", "/de/...", "/nl/..."). Any other
   * address gets the client-rendered app shell with status 404, so that search engines and API
   * clients do not take it for a page. The app then shows its "not found" page in the language of
   * the address. Only the routes in {@link #CLIENT_ROUTES} get the shell with status 200.
   *
   * <p>A frontend build without prerendered pages has no {@code index.csr.html}. Then every address
   * without a file extension is an app route, as before prerendering.
   *
   * <p>Every page is sent with its {@link ContentSecurityPolicy}, {@link #PAGE_CACHE_CONTROL} and,
   * with status 200, an entity tag, so that a cached page is checked on every visit and a page that
   * did not change costs only a "304 Not Modified" answer.
   *
   * <p>The method is left out of the OpenAPI spec, because it serves the website and is not part of
   * the REST API. The spec is what the MCP server describes to AI clients.
   *
   * @param path the requested path without the leading slash
   * @param request the request, for its "If-None-Match" header
   * @return the page HTML with status 200 for an app route, status 304 when the cached page is
   *     current, or status 404
   */
  @GET
  @Operation(hidden = true)
  @Path("{path: .*}")
  @Produces(MediaType.TEXT_HTML)
  public Response index(@PathParam("path") String path, @Context Request request) {
    if (path.equals("api") || path.startsWith(API_PREFIX)) {
      return Response.status(Response.Status.NOT_FOUND).build();
    }

    Optional<Page> prerendered = prerenderedPageResource(path).flatMap(this::page);

    if (prerendered.isPresent()) {
      return found(prerendered.get(), request);
    }

    Optional<Page> shell = Optional.empty();

    for (String name : APP_SHELLS) {
      shell = page(RESOURCE_ROOT + name);

      if (shell.isPresent()) {
        break;
      }
    }

    if (shell.isEmpty()) {
      return Response.status(Response.Status.NOT_FOUND).build();
    }

    if (isClientRoute(path, exists(RESOURCE_ROOT + PRERENDER_SHELL))) {
      return found(shell.get(), request);
    }

    return Response.status(Response.Status.NOT_FOUND)
        .entity(shell.get().body())
        .header(HttpHeaders.CACHE_CONTROL, PAGE_CACHE_CONTROL)
        .header(HttpHeaders.VARY, PAGE_VARY)
        .header(CONTENT_SECURITY_POLICY, shell.get().contentSecurityPolicy())
        .build();
  }

  /**
   * Answers with a page, or with "304 Not Modified" when the request names the page's current
   * entity tag.
   *
   * @param page the page
   * @param request the request
   * @return the response with status 200 or 304
   */
  private static Response found(Page page, Request request) {
    Response.ResponseBuilder notModified = request.evaluatePreconditions(page.tag());
    Response.ResponseBuilder response =
        notModified != null ? notModified : Response.ok(page.body());

    return response
        .tag(page.tag())
        .header(HttpHeaders.CACHE_CONTROL, PAGE_CACHE_CONTROL)
        .header(HttpHeaders.VARY, PAGE_VARY)
        .header(CONTENT_SECURITY_POLICY, page.contentSecurityPolicy())
        .build();
  }

  /**
   * Tells whether the app shell is the right page for an address that has no prerendered page.
   *
   * @param path the requested path without the leading slash
   * @param pagesArePrerendered true when the frontend build prerendered its pages
   * @return true for an app route, false for an address that does not exist
   */
  static boolean isClientRoute(String path, boolean pagesArePrerendered) {
    if (FILE_PATH.matcher(path).matches()) {
      return false;
    }

    if (!pagesArePrerendered) {
      return true;
    }

    String route = path.endsWith("/") ? path.substring(0, path.length() - 1) : path;

    return CLIENT_ROUTES.contains(route);
  }

  /**
   * Gives the class path name of the prerendered HTML for a route. The Angular build writes the
   * page for "plugins/example" to "plugins/example/index.html", and the home page to "index.html".
   *
   * @param path the requested path without the leading slash
   * @return the resource name, or empty when the path cannot be a prerendered route
   */
  static Optional<String> prerenderedPageResource(String path) {
    String route = path.endsWith("/") ? path.substring(0, path.length() - 1) : path;

    if (route.isEmpty()) {
      return Optional.of(RESOURCE_ROOT + "index.html");
    }

    if (!PAGE_PATH.matcher(route).matches()) {
      return Optional.empty();
    }

    return Optional.of(RESOURCE_ROOT + route + "/index.html");
  }

  private static boolean exists(String resourceName) {
    return Thread.currentThread().getContextClassLoader().getResource(resourceName) != null;
  }

  private Optional<Page> page(String resourceName) {
    Page cached = pages.get(resourceName);

    if (cached != null) {
      return Optional.of(cached);
    }

    Optional<Page> loaded = load(resourceName);
    loaded.ifPresent(page -> pages.put(resourceName, page));

    return loaded;
  }

  private static Optional<Page> load(String resourceName) {
    try (InputStream in =
        Thread.currentThread().getContextClassLoader().getResourceAsStream(resourceName)) {
      if (in == null) {
        return Optional.empty();
      }

      byte[] body = in.readAllBytes();

      return Optional.of(new Page(body, entityTag(body), ContentSecurityPolicy.forPage(body)));
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }

  /**
   * Gives the entity tag of a page: the first 16 bytes of its SHA-256 hash, as hex.
   *
   * @param body the HTML
   * @return the entity tag
   */
  static EntityTag entityTag(byte[] body) {
    try {
      byte[] hash = MessageDigest.getInstance("SHA-256").digest(body);

      return new EntityTag(HexFormat.of().formatHex(hash, 0, 16));
    } catch (NoSuchAlgorithmException e) {
      throw new IllegalStateException("SHA-256 is part of every Java runtime", e);
    }
  }
}
