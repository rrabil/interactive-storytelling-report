--[[
Docs That Work: the "Use with AI" menu for Quarto.

A thin wrapper around the kit's shared menu (use-with-ai.js and
use-with-ai.css, copies of the kit's menu/ folder). Turn it on in
_quarto.yml or in a page's front matter:

  use-with-ai: true                     # all five options
  use-with-ai: [view-markdown, view-llms-txt]   # only these, in this order

The menu needs Quarto's own Markdown output. Turn it on in _quarto.yml:

  website:
    llms-txt: true

Quarto then writes <page>.llms.md beside each page and llms.txt at the
site root. The menu links to those files.

Placement: the menu goes in the page's title block. If the title block
is hidden, it goes at the top of the page content. To put it somewhere
else, add an empty <div data-use-with-ai></div> to the page where you
want it. The filter's own menu then removes itself.
]]

local OPTIONS = {
  ["copy-markdown"] = true,
  ["view-markdown"] = true,
  ["view-llms-txt"] = true,
  ["open-chatgpt"] = true,
  ["open-claude"] = true,
}

-- Put the filter's menu in the title block, or drop it when the page
-- has its own mount point. Runs before the menu script mounts menus.
local PLACE = [[
<script>
(function () {
  var auto = document.querySelector('[data-use-with-ai][data-uwa-auto]');
  if (!auto) return;
  if (document.querySelectorAll('[data-use-with-ai]').length > 1) { auto.remove(); return; }
  var title = document.querySelector('#title-block-header .quarto-title');
  if (title && title.offsetParent !== null) title.insertBefore(auto, title.firstChild);
})();
</script>
]]

local STYLE = [[
<style>
.uwa-quarto { float: right; margin: 0 0 1rem 1rem; }
.quarto-title .uwa-quarto { margin-top: .6rem; }
@media (max-width: 575.98px) { .uwa-quarto { float: none; margin: 0 0 1rem; } }
</style>
]]

local function to_list(value)
  local out = {}
  for _, v in ipairs(value) do
    local id = pandoc.utils.stringify(v)
    if not OPTIONS[id] then
      error("use-with-ai: unknown option '" .. id .. "'. Use: copy-markdown, view-markdown, view-llms-txt, open-chatgpt, open-claude.")
    end
    table.insert(out, id)
  end
  return out
end

local function setting(meta)
  local value = meta["use-with-ai"]
  if value == nil or value == false then return nil end
  if pandoc.utils.type(value) == "boolean" then return value and {} or nil end
  if pandoc.utils.type(value) == "List" then return to_list(value) end
  if pandoc.utils.type(value) == "table" and value.options then return to_list(value.options) end
  local text = pandoc.utils.stringify(value)
  if text == "true" then return {} end
  if text == "false" or text == "" then return nil end
  error("use-with-ai: set it to true or to a list of option IDs.")
end

local function js_string(s)
  return '"' .. s:gsub('\\', '\\\\'):gsub('"', '\\"') .. '"'
end

function Pandoc(doc)
  if not quarto.doc.is_format("html") then return doc end
  local options = setting(doc.meta)
  if options == nil then return doc end

  -- index.html -> index.llms.md, the file Quarto's llms-txt option writes.
  local out = quarto.doc.output_file or "index.html"
  local name = pandoc.path.filename(out):gsub("%.html?$", "")
  local offset = (quarto.project and quarto.project.offset) or "."
  local ids = {}
  for _, id in ipairs(options) do table.insert(ids, js_string(id)) end
  local config = "<script>window.UseWithAIConfig={markdownUrl:" .. js_string(name .. ".llms.md")
    .. ",llmsUrl:" .. js_string(offset .. "/llms.txt")
    .. (#ids > 0 and (",options:[" .. table.concat(ids, ",") .. "]") or "")
    .. "};</script>"

  quarto.doc.add_html_dependency({
    name = "use-with-ai",
    version = "1.0.0",
    scripts = {"use-with-ai.js"},
    stylesheets = {"use-with-ai.css"},
  })
  quarto.doc.include_text("in-header", config .. STYLE)
  quarto.doc.include_text("after-body", PLACE)
  doc.blocks:insert(1, pandoc.RawBlock("html", '<div class="uwa-quarto" data-use-with-ai data-uwa-auto></div>'))
  return doc
end
