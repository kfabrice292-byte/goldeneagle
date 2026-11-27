import os
import re
from bs4 import BeautifulSoup

errors = []
warnings = []

print("=== RUNNING FULL VERIFICATION ON GOLDEN EAGLE REDESIGN ===")

# 1. Check all HTML files
html_files = []
for root, dirs, files in os.walk('redesign'):
    for f in files:
        if f.endswith('.html') and not f.startswith('.'):
            html_files.append(os.path.join(root, f))

print(f"Total HTML files found: {len(html_files)}")

# 2. Check for provisional strings
provisional_terms = [
    'Aperçu produit',
    'Titre Produit',
    'Description du produit.',
    'Product Title',
    'Product description.',
    'Lorem ipsum'
]

for p in html_files:
    with open(p, 'r', encoding='utf-8', errors='ignore') as f:
        text = f.read()
    for term in provisional_terms:
        if term in text:
            errors.append(f"Provisional term '{term}' found in {p}")

# 3. Check all links and images
for p in html_files:
    with open(p, 'r', encoding='utf-8', errors='ignore') as f:
        soup = BeautifulSoup(f.read(), 'html.parser')

    # Images
    for img in soup.find_all('img'):
        src = img.get('src')
        if src and not src.startswith(('http', 'data:')):
            img_path = os.path.normpath(os.path.join(os.path.dirname(p), src))
            if not os.path.exists(img_path):
                errors.append(f"Broken image in {p}: {src} -> {img_path}")

    # Links
    ids = set(elem.get('id') for elem in soup.find_all(id=True))
    for a in soup.find_all('a'):
        href = a.get('href')
        if not href or href.startswith(('http', 'mailto:', 'tel:', 'javascript')):
            continue
        if href.startswith('#'):
            if len(href) > 1 and href[1:] not in ids:
                errors.append(f"Broken in-page anchor in {p}: {href}")
        else:
            parts = href.split('#')
            file_part = parts[0].split('?')[0]
            if file_part:
                target_file = os.path.normpath(os.path.join(os.path.dirname(p), file_part))
                if not os.path.exists(target_file):
                    errors.append(f"Broken link in {p}: {href} -> {target_file}")
                elif len(parts) > 1:
                    target_id = parts[1].split('?')[0]
                    with open(target_file, 'r', encoding='utf-8', errors='ignore') as tf:
                        tsoup = BeautifulSoup(tf.read(), 'html.parser')
                    tids = set(elem.get('id') for elem in tsoup.find_all(id=True))
                    if target_id not in tids:
                        errors.append(f"Broken cross-page anchor in {p}: {href} (#{target_id} not in {target_file})")

# 4. Check Key Required Content (from user request)
index_fr = open('redesign/index.html', 'r', encoding='utf-8').read()
about_fr = open('redesign/about.html', 'r', encoding='utf-8').read()
services_fr = open('redesign/services.html', 'r', encoding='utf-8').read()
products_fr = open('redesign/products.html', 'r', encoding='utf-8').read()

# I. Page d'accueil
if "POURQUOI CHOISIR GOLDEN EAGLE ?" not in index_fr:
    errors.append("index.html missing 'POURQUOI CHOISIR GOLDEN EAGLE ?'")
if "NOS RÉALISATIONS" not in index_fr:
    errors.append("index.html missing 'NOS RÉALISATIONS'")

# II. Page À Propos
if "BEYOND PERFORMANCE" not in about_fr or "NOTRE SLOGAN" not in about_fr:
    errors.append("about.html missing distinctive slogan block")
if "NOS QUATRE PILIERS FONDAMENTAUX" not in about_fr:
    errors.append("about.html missing 'NOS QUATRE PILIERS FONDAMENTAUX'")
if "COMPORTEMENT ÉTHIQUE ET INTÉGRITÉ" not in about_fr:
    errors.append("about.html missing 'COMPORTEMENT ÉTHIQUE ET INTÉGRITÉ'")
if "L'Honnêteté" not in about_fr or "La Lutte Contre la Corruption" not in about_fr:
    errors.append("about.html missing 5 ethics pillars")
if "siege-bureau-ouaga.jpg" not in about_fr or "garage-parc-technique.jpg" not in about_fr:
    errors.append("about.html missing facilities gallery photos")

# III. Produits
if "Nitrate d'Ammonium PPAN" not in products_fr:
    errors.append("products.html missing real default product in modal")

# IV. Services
if "Présentation générale" not in services_fr or "Caractéristiques techniques" not in services_fr:
    errors.append("services.html missing double-level presentation")

print(f"Verification completed: {len(errors)} errors, {len(warnings)} warnings.")
if errors:
    print("ERRORS:")
    for e in errors:
        print(" -", e)
else:
    print("ALL CHECKS PASSED PERFECTLY!")
