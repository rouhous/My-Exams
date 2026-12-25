#!/bin/bash
# مفتاح الوصول: يضبط بصمة data/access.json داخل shared/access-gate.js (CFG_VER)،
# و يحدّث وسم السكربت في كل صفحات HTML إلى بصمة access-gate.js نفسها.
# يُشغَّل بعد أي تعديل على access.json أو access-gate.js، قبل النشر.
set -e
cd "$(dirname "$0")/.."
CFG=$(md5sum data/access.json | cut -c1-8)
sed -i "s/var CFG_VER = '[^']*';/var CFG_VER = '$CFG';/" shared/access-gate.js
GATE=$(md5sum shared/access-gate.js | cut -c1-8)
TAG="<script src=\"/shared/access-gate.js?v=$GATE\"></script>"
while IFS= read -r f; do
  grep -q 'shared/access-gate.js' "$f" || continue
  sed -i "s|<script src=\"/shared/access-gate.js?v=[0-9a-f]*\"></script>|$TAG|" "$f"
done < <(find . -name '*.html' -not -path './.git/*')
sed -i "s|data/access.json?v=[0-9a-f]*|data/access.json?v=$CFG|" available.html
echo "access.json=$CFG gate=$GATE"
