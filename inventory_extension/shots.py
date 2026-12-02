import html, re, subprocess
out = open("output.txt").read()
code = open("model.py").read()
start = code.index("def solve_given"); end = code.index("def lam_for")
snippet = code[start:end].rstrip()
prompt = open("ai_prompt.txt").read()
CSS = """body{margin:0;background:#f3f3f3;font-family:'DejaVu Sans Mono',monospace}
.win{margin:14px;border-radius:8px;overflow:hidden;box-shadow:0 2px 10px #0003;background:#1e1e1e;width:%dpx}
.bar{background:#323232;color:#ccc;font:12px 'DejaVu Sans',sans-serif;padding:7px 12px}
.bar b{display:inline-block;width:11px;height:11px;border-radius:50%%;margin-right:6px;vertical-align:-1px}
pre{margin:0;padding:12px 16px;color:#e6e6e6;font-size:%dpx;line-height:1.35;white-space:pre-wrap}
.p{color:#7ec699}.k{color:#f2a600}.u{color:#9cdcfe}"""
def page(title, body, width=900, fs=12):
    return f"""<html><head><style>{CSS % (width, fs)}</style></head><body><div class=win>
<div class=bar><b style=background:#ff5f56></b><b style=background:#ffbd2e></b><b style=background:#27c93f></b> {title}</div>
<pre>{body}</pre></div></body></html>"""
o = html.escape(out)
o = re.sub(r"(C  Extension[^\n]*|D  Chance[^\n]*)", r"<span class=k>\1</span>", o)
open("shot_terminal.html","w").write(page("bash — inventory_extension", "<span class=p>$ python3 model.py</span>\n"+o, 900, 11))
open("shot_code.html","w").write(page("model.py — Lagrangian solver (AI-generated, reviewed)", html.escape(snippet), 900, 12))
open("shot_prompt.html","w").write(page("Claude Code — prompt given to the AI tool", "<span class=u>&gt; </span>"+html.escape(prompt), 900, 12))
