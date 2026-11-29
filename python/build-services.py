#!/usr/bin/env python3
"""Generate static service pages from JSON using the site's HTML template."""

import argparse
import html
import json
import os
import re
import unicodedata
from pathlib import Path


SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_DIR = SCRIPT_DIR.parent
DEFAULT_JSON = SCRIPT_DIR / "services.json"
DEFAULT_TEMPLATE = PROJECT_DIR / "services-template.html"
DEFAULT_OUTPUT_DIR = PROJECT_DIR / "services"


def _replace_element_contents(document, element_id, content):
    """Replace the inner HTML of the element with the given id."""
    escaped_id = re.escape(element_id)
    pattern = re.compile(
        r"(?P<start><(?P<tag>[a-z][\w:-]*)\b"
        r"(?=[^>]*\bid\s*=\s*(?:\"" + escaped_id + r"\"|'" + escaped_id + r"'))"
        r"[^>]*>)(?P<content>.*?)(?P<end></(?P=tag)\s*>)",
        re.IGNORECASE | re.DOTALL,
    )
    updated_document, count = pattern.subn(
        lambda match: match.group("start") + content + match.group("end"),
        document,
        count=1,
    )
    if count != 1:
        raise ValueError(f'Template must contain an element with id="{element_id}".')
    return updated_document


def _replace_tag_attribute(document, tag_name, selector_attribute, selector_value,
                           target_attribute, replacement):
    """Update an attribute on the first tag matching a selector attribute."""
    escaped_selector = re.escape(selector_value)
    tag_pattern = re.compile(
        r"<" + re.escape(tag_name) + r"\b"
        r"(?=[^>]*\b" + re.escape(selector_attribute) + r"\s*=\s*"
        r"(?:\"" + escaped_selector + r"\"|'" + escaped_selector + r"'))"
        r"[^>]*>",
        re.IGNORECASE,
    )
    match = tag_pattern.search(document)
    if not match:
        raise ValueError(
            f'Template must contain a <{tag_name}> with '
            f'{selector_attribute}="{selector_value}".'
        )

    tag = match.group(0)
    attribute_pattern = re.compile(
        r"(\b" + re.escape(target_attribute) + r"\s*=\s*)([\"']).*?\2",
        re.IGNORECASE | re.DOTALL,
    )
    updated_tag, count = attribute_pattern.subn(
        lambda attribute_match: (
            attribute_match.group(1)
            + attribute_match.group(2)
            + html.escape(replacement, quote=True)
            + attribute_match.group(2)
        ),
        tag,
        count=1,
    )
    if count != 1:
        raise ValueError(
            f'The selected <{tag_name}> must have a quoted '
            f'{target_attribute} attribute.'
        )
    return document[:match.start()] + updated_tag + document[match.end():]


def _slugify(value):
    ascii_value = (
        unicodedata.normalize("NFKD", value)
        .encode("ascii", "ignore")
        .decode("ascii")
        .lower()
    )
    return re.sub(r"[^a-z0-9]+", "-", ascii_value).strip("-")


def _validate_service(service, index):
    if not isinstance(service, dict):
        raise ValueError(f"Item {index} must be a JSON object.")

    for field in ("metaContent", "pageHeading", "pageSummary",
                  "bodyShortDescription"):
        if field not in service or not isinstance(service[field], str):
            raise ValueError(f'Item {index} must have a string "{field}" value.')

    paragraphs = service.get("paragraphs")
    if not isinstance(paragraphs, list) or not all(
        isinstance(paragraph, str) for paragraph in paragraphs
    ):
        raise ValueError(f'Item {index} must have a "paragraphs" array of strings.')


def _render_page(template, service, output_dir):
    page_heading = service["pageHeading"]
    title = f"{page_heading} | Locksmith Services in Metro Manila"
    document = _replace_element_contents(
        template, "page-title", html.escape(title, quote=False)
    )
    document = _replace_element_contents(
        document, "page-heading", html.escape(page_heading, quote=False)
    )
    document = _replace_element_contents(
        document, "page-summary", html.escape(service["pageSummary"], quote=False)
    )
    document = _replace_element_contents(
        document,
        "body-short-description",
        html.escape(service["bodyShortDescription"], quote=False),
    )

    paragraphs = "\n".join(
        f"          <p>{html.escape(paragraph, quote=False)}</p>"
        for paragraph in service["paragraphs"]
    )
    document = _replace_element_contents(document, "paragraphs", paragraphs)

    safe_meta_content = service["metaContent"]
    document = _replace_tag_attribute(
        document, "meta", "id", "meta-description", "content", safe_meta_content
    )
    document = _replace_tag_attribute(
        document, "meta", "property", "og:title", "content", title
    )
    document = _replace_tag_attribute(
        document, "meta", "property", "og:description", "content",
        safe_meta_content,
    )

    relative_root = Path(os.path.relpath(PROJECT_DIR, output_dir)).as_posix()
    prefix = "" if relative_root == "." else relative_root + "/"
    for original, replacement in (
        ('href="css/styles.css"', f'href="{prefix}css/styles.css"'),
        ('src="js/service-data.js"', f'src="{prefix}js/service-data.js"'),
        ('src="js/site.js"', f'src="{prefix}js/site.js"'),
        ('href="index.html#gallery"', f'href="{prefix}index.html#gallery"'),
        ('href="index.html"', f'href="{prefix}index.html"'),
        ('href="services.html"', f'href="{prefix}services.html"'),
    ):
        document = document.replace(original, replacement)

    return document


def build_services(json_path, template_path, output_dir):
    """Build one HTML file per JSON item and return the generated paths."""
    with json_path.open("r", encoding="utf-8") as json_file:
        services = json.load(json_file)
    if not isinstance(services, list):
        raise ValueError("The JSON document must contain an array of service objects.")

    template = template_path.read_text(encoding="utf-8")
    output_dir.mkdir(parents=True, exist_ok=True)
    generated_paths = []
    used_names = set()

    for index, service in enumerate(services, start=1):
        _validate_service(service, index)
        slug = _slugify(service["pageHeading"]) or f"service-{index}"
        filename = f"{slug}.html"
        suffix = 2
        while filename in used_names:
            filename = f"{slug}-{suffix}.html"
            suffix += 1
        used_names.add(filename)

        output_path = output_dir / filename
        output_path.write_text(
            _render_page(template, service, output_dir),
            encoding="utf-8",
        )
        generated_paths.append(output_path)

    return generated_paths


def main():
    parser = argparse.ArgumentParser(
        description="Generate static locksmith service pages from a JSON array."
    )
    parser.add_argument(
        "json_file",
        nargs="?",
        type=Path,
        default=DEFAULT_JSON,
        help=f"Input JSON file (default: {DEFAULT_JSON})",
    )
    parser.add_argument(
        "--template",
        type=Path,
        default=DEFAULT_TEMPLATE,
        help=f"HTML template (default: {DEFAULT_TEMPLATE})",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=DEFAULT_OUTPUT_DIR,
        help=f"Output directory (default: {DEFAULT_OUTPUT_DIR})",
    )
    args = parser.parse_args()

    try:
        generated_paths = build_services(
            args.json_file.resolve(),
            args.template.resolve(),
            args.output_dir.resolve(),
        )
    except (OSError, json.JSONDecodeError, ValueError) as error:
        parser.error(str(error))

    print(f"Generated {len(generated_paths)} service page(s):")
    for generated_path in generated_paths:
        print(f"  {generated_path}")


if __name__ == "__main__":
    main()