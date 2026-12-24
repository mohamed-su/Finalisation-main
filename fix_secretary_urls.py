import re

path = r'C:\Users\HP\Downloads\Success-master\SUCCESS\front\src\pages\secretary\ValidateProtocols.tsx'

with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

# Remplacer BASE_URL}/api/files par BASE_URL}/files
fixed = content.replace('${BASE_URL}/api/files', '${BASE_URL}/files')

count = content.count('${BASE_URL}/api/files')
print(f'Occurrences corrigees: {count}')

with open(path, 'w', encoding='utf-8') as f:
    f.write(fixed)

print('Done')
