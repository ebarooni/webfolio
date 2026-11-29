package dev.barooni.contactform.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.eclipse.microprofile.openapi.annotations.enums.SchemaType;
import org.eclipse.microprofile.openapi.annotations.media.Schema;

/** DTO that represents the structure of contact form request. */
@Schema(
    name = "ContactFormRequest",
    description = "DTO that represents the structure of contact form request.")
public class ContactFormRequest {

  /**
   * A host name with at least one dot, an optional "http://" or "https://" before it, and an
   * optional path after it. Same rule as the frontend form.
   */
  public static final String WEBSITE_PATTERN =
      "^((https?://)?[^\\s/?#.]+(\\.[^\\s/?#.]+)+([/?#]\\S*)?)?$";

  @Email
  @NotBlank
  @Schema(
      description = "Email address for responding to the user.",
      examples = {"jane.doe@example.com"},
      format = "email",
      maxLength = 254,
      minLength = 3,
      required = true,
      type = SchemaType.STRING)
  @Size(max = 254, min = 3)
  public String email;

  @NotBlank
  @Schema(
      description = "Name of the person submitting the form.",
      examples = {"Jane Doe"},
      maxLength = 100,
      minLength = 1,
      required = true,
      type = SchemaType.STRING)
  @Size(max = 100, min = 1)
  public String name;

  @NotBlank
  @Schema(
      description = "Message text provided by the user.",
      examples = {"Hi, I would like to know more about your services."},
      maxLength = 1000,
      minLength = 1,
      required = true,
      type = SchemaType.STRING)
  @Size(max = 1000, min = 1)
  public String message;

  /** An optional web address, with or without "https://". The pattern also allows an empty text. */
  @Pattern(regexp = WEBSITE_PATTERN, flags = Pattern.Flag.CASE_INSENSITIVE)
  @Schema(
      description = "Optional website of the sender, with or without https://.",
      examples = {"https://example.com"},
      maxLength = 200,
      required = false,
      type = SchemaType.STRING)
  @Size(max = 200)
  public String website;

  /**
   * Bot check: the trap field. The form hides it from people and from screen readers, so a value
   * means that a bot filled in every field it found. It has an ordinary name, so that a bot does
   * not see it as a trap; nobody adds a fax field to a contact form today, so it does not clash
   * with a real field. Not part of the documented API.
   */
  @Schema(hidden = true)
  @Size(max = 200)
  public String fax;

  /**
   * Bot check: the milliseconds between the moment the form opened and the moment it was sent. A
   * script that posts to the API directly does not send it, or sends a small value. The form itself
   * never sends less than {@code contact-form.min-fill-time}: it waits until that time has passed.
   * Not part of the documented API.
   */
  @Schema(hidden = true)
  public Long duration;
}
