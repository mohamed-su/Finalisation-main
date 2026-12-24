import os
import re

src_dir = r'C:/Users/HP/Downloads/Success-master/SUCCESS/front/src'
count_files = 0
count_fixes = 0

for root, dirs, files in os.walk(src_dir):
    for fname in files:
        if fname.endswith(('.tsx', '.ts', '.jsx', '.js')):
            fpath = os.path.join(root, fname)
            with open(fpath, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()
            
            # Chercher BASE_URL}/api/ ou /api/api/
            if '${BASE_URL}/api/' in content or '/api/api/' in content:
                fixed = content.replace('${BASE_URL}/api/', '${BASE_URL}/')
                fixed = fixed.replace('/api/api/', '/api/')
                if fixed != content:
                    with open(fpath, 'w', encoding='utf-8') as f:
                        f.write(fixed)
                    count_files += 1
                    count_fixes += content.count('${BASE_URL}/api/') + content.count('/api/api/')
                    print(f'Corrige: {fname} ({content.count("${BASE_URL}/api/")} occurrences)')

print(f'\nTotal: {count_files} fichiers, {count_fixes} corrections')
