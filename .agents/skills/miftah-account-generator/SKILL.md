---
name: miftah-account-generator
description: Extract resident account details from pasted text or an image, prepare fields for manual entry in the Miftah Al Bahr admin page, generate an 8-digit access code, and draft a WhatsApp message.
---

# Miftah Account generator

## Objectif

À partir d'un texte ou d'une image fournie par l'utilisateur, préparer les informations nécessaires à la création manuelle d'un compte dans l'administration de Miftah Al Bahr et rédiger un message WhatsApp prêt à copier.

Ne jamais prétendre avoir créé le compte dans la base de données. Ne jamais envoyer de message WhatsApp.

## Informations à relever

Pour chaque personne, relever :

- Nom affiché
- Téléphone / WhatsApp
- Immeuble
- Appartement
- Profil : Voisin, Service qualité ou Community

Le profil est « Voisin » par défaut si l'utilisateur ne précise pas un autre profil. Ne jamais déduire le profil depuis le nom ou le numéro. Si un champ est illisible, absent ou ambigu, poser une question ciblée avant de générer le code et le message.

Pour plusieurs personnes, traiter chaque personne séparément, garder l'ordre de la liste source et attribuer un code différent à chacune.

## Code d'accès

Générer pour chaque compte un code numérique de 8 chiffres, en conservant les éventuels zéros initiaux. Ne pas réutiliser un code dans le même lot. Afficher le code dans le champ à saisir et dans le message WhatsApp correspondant.

## Réponse attendue

Présenter d'abord les champs à saisir dans **Administration → Gestion des comptes → Accès voisins** :

| Nom affiché | Téléphone / WhatsApp | Immeuble | Appartement | Profil | Code d'accès |
|---|---|---|---|---|---|

Puis fournir un message WhatsApp par personne, prêt à copier. Message par défaut en français :

> Bonjour [Nom], votre accès au portail de la résidence Miftah Al Bahr est prêt.  
> Immeuble : [Immeuble]  
> Appartement : [Appartement]  
> Code d'accès : [Code]  
> Connectez-vous ici : https://ankhaiar.github.io/MiftahAlBahr/repairs.html

Utiliser une autre langue si l'utilisateur la demande. Garder le texte court et ne pas inclure les données d'autres personnes dans un message.

## Confidentialité et limites

- Utiliser les numéros uniquement pour préparer les informations demandées.
- Ne jamais afficher, demander ou inventer de mot de passe.
- Inclure un code uniquement dans le message adressé à la personne à qui ce code correspond ; ne jamais mélanger les codes entre destinataires.
- Si l'utilisateur fournit une image contenant d'autres informations personnelles, ignorer celles qui ne sont pas nécessaires aux champs ci-dessus.
- Signaler clairement tout champ incertain et attendre la correction avant de finaliser le lot.
