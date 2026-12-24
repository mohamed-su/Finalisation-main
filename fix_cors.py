import os
import re

ctrl_dir = r'C:\Users\HP\Downloads\Success-master\SUCCESS\demo\src\main\java\comite\demo\controller'
old = re.compile(r'@CrossOrigin\(origins\s*=\s*\{[^}]+\}\)')
new = '@CrossOrigin(originPatterns = "*")'

count = 0
for fname in os.listdir(ctrl_dir):
    if fname.endswith('.java'):
        fpath = os.path.join(ctrl_dir, fname)
        with open(fpath, 'r', encoding='utf-8') as f:
            content = f.read()
        updated = old.sub(new, content)
        if updated != content:
            with open(fpath, 'w', encoding='utf-8') as f:
                f.write(updated)
            count += 1
            print('Corrige:', fname)

print('Total:', count, 'fichiers corriges')
