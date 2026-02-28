import sys
with open('src/GlobalOriginGuard.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

ap = 0
md = 0
div = 0
for i, line in enumerate(lines):
    if '<AnimatePresence' in line and '/>' not in line: ap += 1
    if '</AnimatePresence' in line:
        ap -= 1
        if ap < 0: print(f"ERROR: Unmatched </AnimatePresence> at line {i+1}")
    
    if '<motion.div' in line and ('className="absolute' not in line or '/>' not in line): 
        if 'className="w-8' not in line and 'rounded-full h-8 w-8' not in line and 'className="w-5' not in line:
            # Simple heuristic
            pass
        # Better: use regex
import re
ap_stack = []
md_stack = []
div_stack = []

for i, line in enumerate(lines):
    for match in re.finditer(r'<AnimatePresence([^>]*)>', line):
        if not match.group(0).endswith('/>'): ap_stack.append(i+1)
    for match in re.finditer(r'</AnimatePresence>', line):
        if ap_stack: ap_stack.pop()
        else: print(f"Unmatched </AnimatePresence> at {i+1}")

    for match in re.finditer(r'<motion\.div([^>]*)>', line):
        if not match.group(0).endswith('/>'): md_stack.append(i+1)
    for match in re.finditer(r'</motion\.div>', line):
        if md_stack: md_stack.pop()
        else: print(f"Unmatched </motion.div> at {i+1}")
        
    for match in re.finditer(r'<div([^>]*)>', line):
        if not match.group(0).endswith('/>'): div_stack.append(i+1)
    for match in re.finditer(r'</div>', line):
        if div_stack: div_stack.pop()
        else: print(f"Unmatched </div> at {i+1}")

print(f"Unclosed AP: {ap_stack}")
print(f"Unclosed MD: {md_stack}")
print(f"Unclosed DIV: {div_stack}")
