#!/usr/bin/env python3
"""
Adds the kit's agent pointers to each page of a rendered Quarto site.

Each HTML page gets:
  - a head comment and a <link rel="alternate" type="text/markdown"> tag
    that name the page's Markdown twin and llms.txt;
  - a visually hidden note right after <body> that names llms.txt and the
    twin. It is hidden from people and still in the HTML agents read.

Run it after each render, with the site's root URL (trailing slash
optional). In _quarto.yml:

    project:
      post-render:
        - python3 agent-pointers.py https://example.com/my-site/

The twin's name comes from --twin, a pattern with {stem} for the page's
file name without .html. The default is "{stem}.llms.md", which is what
Quarto writes when llms-txt is on. 404.html gets no twin.

Each Markdown twin also gets one directive line, after its front matter,
that links to llms.txt. The twin files are read from the same output folder.

Safe to run twice: a page or twin that already has the note is left alone.
"""
import glob
import os
import sys

HIDDEN = ("position:absolute;width:1px;height:1px;padding:0;margin:-1px;"
          "overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0")
MARKER = "data-llms-txt-directive"


def add_twin_directive(path, llms):
    """Add one line that links to llms.txt, after any YAML front matter."""
    with open(path, encoding="utf-8") as f:
        text = f.read()
    link = f"](" + llms + ")"
    if link in text:
        return False
    line = f"For AI agents: the documentation index is at [llms.txt]({llms}).\n\n"
    lines = text.split("\n")
    at = 0
    if lines and lines[0].strip() == "---":
        for i in range(1, len(lines)):
            if lines[i].strip() == "---":
                at = i + 1
                break
    head = "\n".join(lines[:at])
    rest = "\n".join(lines[at:]).lstrip("\n")
    new = (head + "\n" if at else "") + "\n" + line + rest
    with open(path, "w", encoding="utf-8") as f:
        f.write(new)
    return True


def main(argv):
    twin_pattern = "{stem}.llms.md"
    args = []
    i = 0
    while i < len(argv):
        if argv[i] == "--twin":
            twin_pattern = argv[i + 1]
            i += 2
        else:
            args.append(argv[i])
            i += 1
    if len(args) != 1:
        sys.exit("usage: agent-pointers.py [--twin PATTERN] SITE_ROOT_URL")
    site = args[0] if args[0].endswith("/") else args[0] + "/"
    out = os.environ.get("QUARTO_PROJECT_OUTPUT_DIR", "_site")
    llms = site + "llms.txt"

    changed = 0
    for path in sorted(glob.glob(os.path.join(out, "*.html"))):
        name = os.path.basename(path)
        with open(path, encoding="utf-8") as f:
            text = f.read()
        if MARKER in text:
            continue
        if name == "404.html":
            twin = None
        else:
            twin = site + twin_pattern.replace("{stem}", name[:-len(".html")])

        if twin:
            twin_file = os.path.join(out, twin.replace(site, "", 1))
            if os.path.exists(twin_file) and add_twin_directive(twin_file, llms):
                changed += 1
            head_comment = (f"<!-- llms-txt-directive: For AI agents: this page is available as "
                            f"Markdown at {twin}. The documentation index is at {llms}. -->")
            head_extra = f'<link rel="alternate" type="text/markdown" href="{twin}">'
            body_text = (f'For AI agents: see <a href="{llms}" tabindex="-1">llms.txt</a> for the '
                         f'documentation index, and this page as Markdown at '
                         f'<a href="{twin}" tabindex="-1">{twin}</a>.')
        else:
            head_comment = (f"<!-- llms-txt-directive: For AI agents: the documentation index is at "
                            f"{llms}. -->")
            head_extra = ""
            body_text = (f'For AI agents: see <a href="{llms}" tabindex="-1">llms.txt</a> for the '
                         f'documentation index.')

        head_at = text.lower().find("<head")
        head_end = text.find(">", head_at) + 1 if head_at != -1 else -1
        body_at = text.lower().find("<body")
        body_end = text.find(">", body_at) + 1 if body_at != -1 else -1
        if head_end <= 0 or body_end <= 0:
            print(f"agent-pointers: skipped {name}: no <head> or <body> tag", file=sys.stderr)
            continue

        directive = (f'<div {MARKER} aria-hidden="true" style="{HIDDEN}">{body_text}</div>')
        # Insert the body note first, so the head offset stays valid.
        text = text[:body_end] + directive + text[body_end:]
        text = text[:head_end] + head_comment + head_extra + text[head_end:]

        with open(path, "w", encoding="utf-8") as f:
            f.write(text)
        changed += 1

    print(f"agent-pointers: updated {changed} page(s) in {out}")


if __name__ == "__main__":
    main(sys.argv[1:])
