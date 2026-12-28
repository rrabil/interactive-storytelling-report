"""
Post-render step for the report. Makes relative links absolute in the
Markdown copies that AI agents read (*.llms.md). An agent that copies
that text cannot find "media/..." on its own. The HTML pages are not
changed.

Quarto runs this after each render (see post-render in _quarto.yml).
"""
import glob
import os
import re

SITE = "https://storytelling.richardrabil.com/"
OUT = os.environ.get("QUARTO_PROJECT_OUTPUT_DIR", "_site")

# Markdown links and images: ](target) where target is not already absolute,
# is not a data: URI, and does not start with "/" or "#".
LINK = re.compile(r"\]\((?!https?:|data:|mailto:|/|#)([^)\s]+)\)")

changed = 0
for path in glob.glob(os.path.join(OUT, "*.llms.md")):
    with open(path, encoding="utf-8") as f:
        text = f.read()
    new = LINK.sub(lambda m: f"]({SITE}{m.group(1)})", text)
    if new != text:
        with open(path, "w", encoding="utf-8") as f:
            f.write(new)
        changed += 1
print(f"absolute-md-links: updated {changed} Markdown file(s) in {OUT}")
