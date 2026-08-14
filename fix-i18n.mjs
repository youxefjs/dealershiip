import fs from 'fs'
import path from 'path'

let text = fs.readFileSync(path.join(process.cwd(), 'src/lib/i18n.tsx'), 'utf-8')
text = text.replace(/'Salle d'exposition'/g, '"Salle d\'exposition"')
text = text.replace(/'Connectez-vous pour accéder au tableau de bord de la salle d'exposition.'/g, '"Connectez-vous pour accéder au tableau de bord de la salle d\'exposition."')
text = text.replace(/'Gérer l'accès au tableau de bord'/g, '"Gérer l\'accès au tableau de bord"')
text = text.replace(/'Valeur totale de l'inventaire'/g, '"Valeur totale de l\'inventaire"')
text = text.replace(/'Annuler l'annonce'/g, '"Annuler l\'annonce"')
text = text.replace(/'L'acceptation d'une demande supprime cet emplacement pour tous les autres.'/g, '"L\'acceptation d\'une demande supprime cet emplacement pour tous les autres."')
fs.writeFileSync(path.join(process.cwd(), 'src/lib/i18n.tsx'), text)
console.log('Fixed i18n')
