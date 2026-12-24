import os

src_dir = r'C:/Users/HP/Downloads/Success-master/SUCCESS/front/src'

for root, dirs, files in os.walk(src_dir):
    for fname in files:
        if fname.endswith(('.tsx', '.ts', '.jsx', '.js')):
            fpath = os.path.join(root, fname)
            with open(fpath, 'r', encoding='utf-8', errors='ignore') as f:
                lines = f.readlines()
            for i, line in enumerate(lines, 1):
                if '/api/files' in line or 'BASE_URL}/api' in line or 'BASE_URL}/files' in line:
                    print(f'{fname}:{i}: {line.strip()[:120]}')
