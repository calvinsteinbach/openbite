"""Ersetzt CSS light-dark(a,b) durch klassische Regeln: a im normalen Block,
b in einem @media (prefers-color-scheme: dark)-Block. Für ältere Android-WebViews (< Chrome 123)."""
import sys

def split_top(s, sep):
    out, depth, cur = [], 0, ''
    for ch in s:
        if ch == '(': depth += 1
        elif ch == ')': depth -= 1
        if ch == sep and depth == 0: out.append(cur); cur = ''
        else: cur += ch
    out.append(cur); return out

def pick(val, dark):
    while 'light-dark(' in val:
        i = val.find('light-dark('); j = i + len('light-dark('); depth = 1; k = j
        while depth:
            if val[k] == '(': depth += 1
            elif val[k] == ')': depth -= 1
            k += 1
        a, b = split_top(val[j:k-1], ',')
        val = val[:i] + (b if dark else a).strip() + val[k:]
    return val

def parse(css):
    """-> Liste von (prelude, body) bzw. (prelude, [kinder]) für @media."""
    rules, i = [], 0
    while True:
        o = css.find('{', i)
        if o < 0: break
        pre = css[i:o].strip(); depth = 1; k = o + 1
        while depth:
            if css[k] == '{': depth += 1
            elif css[k] == '}': depth -= 1
            k += 1
        body = css[o+1:k-1]
        rules.append((pre, parse(body) if pre.startswith('@media') else body))
        i = k
    return rules

def emit(rules, dark_out, ctx):
    out = []
    for pre, body in rules:
        if isinstance(body, list):
            out.append(pre + '{' + emit(body, dark_out, ctx + [pre]) + '}')
            continue
        decls = [d for d in split_top(body, ';') if d.strip()]
        light = [pick(d, False) for d in decls]
        dark = [pick(d, True) for d in decls if 'light-dark(' in d]
        out.append(pre + '{' + ';'.join(light) + '}')
        if dark: dark_out.append((ctx, pre + '{' + ';'.join(dark) + '}'))
    return '\n'.join(out)

def convert(css):
    dark = []
    light = emit(parse(css), dark, [])
    blocks = []
    for ctx, rule in dark:
        for m in reversed(ctx): rule = m + '{' + rule + '}'
        blocks.append(rule)
    return light + '\n@media (prefers-color-scheme: dark){\n' + '\n'.join(blocks) + '\n}\n'

if __name__ == '__main__':
    src = open(sys.argv[1]).read()
    head = ''
    if src.startswith('/*'):
        e = src.find('*/') + 2; head, src = src[:e] + '\n', src[e:]
    sys.stdout.write(head + convert(src))
