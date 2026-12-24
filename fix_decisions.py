import re

path = r'C:/Users/HP/Downloads/Success-master/SUCCESS/front/src/pages/researcher/Decisions.tsx'

with open(path, 'r', encoding='utf-8', errors='ignore') as f:
    content = f.read()

old = """  const fetchDecisions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/researcher/decisions', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'X-User-ID': localStorage.getItem('userId') || '1',
          'X-User-Role': localStorage.getItem('userRole') || 'researcher'
        }
      });

      if (!response.ok) {
        throw new Error('Erreur lors du chargement des décisions');
      }"""

new = """  const fetchDecisions = async () => {
    try {
      const userData = localStorage.getItem('userData');
      let userId = '1';
      let userRole = 'researcher';
      let token = localStorage.getItem('authToken') || localStorage.getItem('token') || '';
      if (userData) {
        try {
          const user = JSON.parse(userData);
          userId = user.id?.toString() || userId;
          userRole = user.role || userRole;
        } catch {}
      }
      const response = await fetch('/api/researcher/decisions', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'X-User-ID': userId,
          'X-User-Role': userRole
        }
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }"""

if old in content:
    content = content.replace(old, new)
    print("Remplacement effectue")
else:
    print("Pattern non trouve, longueur fichier:", len(content))
    # Chercher approximativement
    idx = content.find("fetchDecisions")
    print("fetchDecisions trouve a:", idx)
    print("Contexte:", repr(content[idx:idx+300]))

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
