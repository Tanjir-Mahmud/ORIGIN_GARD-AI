const fs = require("fs");
const text = fs.readFileSync("src/GlobalOriginGuard.tsx", "utf-8");
const lines = text.split("\n");

let tags = [];
let voidElements = new Set(["img", "input", "br", "hr", "meta", "link", "CountUp", "ChevronRight", "Layers", "Scale", "MapPin", "ShieldCheck", "Terminal", "AlertTriangle", "FileText", "CheckCircle2", "XCircle", "Activity", "Globe", "Award"]);

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Find all tags: <Tag ...> or </Tag>
    const re = /<\/?([a-zA-Z0-9\.]+)([^>]*?)(\/?)>/g;
    let match;
    while ((match = re.exec(line)) !== null) {
        const fullTag = match[0];
        const isSelfClosing = match[3] === '/';
        const isClosingTag = fullTag.startsWith("</");
        const tagName = match[1];

        // Skip comments and JSX self-closing tags
        if (fullTag.includes("!--")) continue;
        if (isSelfClosing) continue;
        if (voidElements.has(tagName)) continue;

        if (isClosingTag) {
            if (tags.length > 0 && tags[tags.length - 1].name === tagName) {
                tags.pop();
            } else {
                console.log(`ERROR: Found closing </${tagName}> at line ${i+1}, but expected </${tags.length ? tags[tags.length - 1].name : 'NOTHING'}>`);
                if(tags.length) console.log(`   Open tag was at line ${tags[tags.length - 1].line}`);
            }
        } else {
            // Opening tag
            if (!line.includes("/>") && !fullTag.endsWith("/>")) {
                tags.push({ name: tagName, line: i+1 });
            }
        }
    }
}
if (tags.length > 0) {
    console.log("UNCLOSED TAGS AT END:");
    for (const t of tags) {
        console.log(`- <${t.name}> opened at line ${t.line}`);
    }
} else {
    console.log("ALL TAGS MATCH!");
}
