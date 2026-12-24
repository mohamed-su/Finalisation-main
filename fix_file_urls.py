import re

files_to_fix = [
    r'C:/Users/HP/Downloads/Success-master/SUCCESS/front/src/pages/secretary/ValidateProtocols.tsx',
    r'C:/Users/HP/Downloads/Success-master/SUCCESS/front/src/pages/committee/ReviewProtocol.tsx',
    r'C:/Users/HP/Downloads/Success-master/SUCCESS/front/src/pages/member/ProtocolEvaluation.tsx',
    r'C:/Users/HP/Downloads/Success-master/SUCCESS/front/src/components/evaluation/EvaluationModal.tsx',
    r'C:/Users/HP/Downloads/Success-master/SUCCESS/front/src/pages/rapporteur/ProtocolDecisions.tsx',
    r'C:/Users/HP/Downloads/Success-master/SUCCESS/front/src/pages/researcher/ProtocolDetails.tsx',
    r'C:/Users/HP/Downloads/Success-master/SUCCESS/front/src/pages/president/FinalReports.tsx',
    r'C:/Users/HP/Downloads/Success-master/SUCCESS/front/src/pages/committee/AssignedProtocols.tsx',
]

for fpath in files_to_fix:
    try:
        with open(fpath, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
        
        # Remplacer ${BASE_URL}/files/ par /api/files/
        fixed = content.replace('${BASE_URL}/files/', '/api/files/')
        fixed = fixed.replace('${BASE_URL}/api/files/', '/api/files/')
        
        if fixed != content:
            with open(fpath, 'w', encoding='utf-8') as f:
                f.write(fixed)
            fname = fpath.split('/')[-1]
            count = content.count('${BASE_URL}/files/')
            print(f'Corrige {fname}: {count} URLs')
        else:
            fname = fpath.split('/')[-1]
            print(f'Pas de changement: {fname}')
    except FileNotFoundError:
        print(f'Fichier non trouve: {fpath.split("/")[-1]}')

print('\nDone')
