import sys
with open('src/GlobalOriginGuard.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

ap = 0
mdp = 0
div = 0
for i, line in enumerate(lines):
    if '<AnimatePresence' in line: ap += 1
    if '</AnimatePresence' in line: ap -= 1
    if '<motion.div' in line and '/>' not in line: mdp += 1
    if '</motion.div' in line: mdp -= 1
    if '<div' in line and '/>' not in line: div += 1
    if '</div' in line: div -= 1
    print(f"Line {i+1}: AP={ap} MD={mdp} DIV={div} | {line.strip()[:40]}")
