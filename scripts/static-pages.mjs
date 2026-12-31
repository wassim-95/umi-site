// GitHub Pages renvoie une erreur 404 pour les routes Angular sans fichier.
// On crée donc un fichier par page (services.html est servi sur /services),
// avec son propre titre et sa propre description pour les moteurs de recherche.
// Les titres doivent rester identiques à ceux de app-routing.module.ts.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const dist = 'dist/umi-site';
const pages = {
  services: {
    title: 'Nos services réseaux et sécurité – UMI Sfax',
    description:
      'Câblage et réseaux, Wi-Fi professionnel, caméras de surveillance, contrôle d’accès et systèmes d’alarme : les services UMI pour les professionnels en Tunisie.',
  },
  'a-propos': {
    title: 'À propos – UMI Sfax',
    description:
      'Basée à Sfax, UMI accompagne entreprises, commerces et institutions dans leurs projets réseau et sécurité, de l’audit à la maintenance.',
  },
  contact: {
    title: 'Contact et devis – UMI Sfax',
    description:
      'Contactez UMI à Sfax pour un devis réseau, vidéosurveillance, contrôle d’accès ou alarme : téléphone, WhatsApp, email ou formulaire.',
  },
};

function swap(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`Balise introuvable dans index.html : ${pattern}`);
  return html.replace(pattern, (_, before, after) => before + value + after);
}

if (!existsSync(`${dist}/index.html`)) throw new Error(`${dist}/index.html est introuvable`);
const index = readFileSync(`${dist}/index.html`, 'utf8');

for (const [path, { title, description }] of Object.entries(pages)) {
  const url = `https://umi.com.tn/${path}`;
  let html = index;
  html = swap(html, /(<title>)[^<]*(<\/title>)/, title);
  html = swap(html, /(<meta name="description" content=")[^"]*(")/, description);
  html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, url);
  html = swap(html, /(<meta property="og:title" content=")[^"]*(")/, title);
  html = swap(html, /(<meta property="og:description" content=")[^"]*(")/, description);
  html = swap(html, /(<meta property="og:url" content=")[^"]*(")/, url);
  writeFileSync(`${dist}/${path}.html`, html);
}
console.log(`Pages statiques créées : ${Object.keys(pages).join(', ')}`);
