import sys
import re

with open('src/GlobalOriginGuard.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

# Remove the onClick handler and pointer classes
text = re.sub(r' cursor-pointer select-none" onClick=\{\(\) => togglePanel\(\'[a-zA-Z]+\'\)\}', '"', text)

# Remove the ChevronRight div block
chevron_pattern = r'''\s*<div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center shrink-0">\s*<ChevronRight size=\{14\} className=\{`text-gray-400 transition-transform duration-300 \$\{openPanels\.[a-zA-Z]+ \? 'rotate-90' : 'rotate-0'\}`\} />\s*</div>'''
text = re.sub(chevron_pattern, '', text)

chevron_pattern2 = r'''\s*<div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center cursor-pointer">\s*<ChevronRight size=\{14\} className="text-gray-400 rotate-90" />\s*</div>'''
text = re.sub(chevron_pattern2, '', text)

with open('src/GlobalOriginGuard.tsx', 'w', encoding='utf-8') as f:
    f.write(text)

print("Icons removed successfully!")
