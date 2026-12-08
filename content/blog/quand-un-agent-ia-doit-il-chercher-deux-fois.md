---
title: "Quand la reformulation d'une requête aide-t-elle la mémoire d'un agent IA ?"
date: "2026-12-07"
description: "Mon article de recherche SQE expliqué simplement : pourquoi les agents de code ont besoin de mémoire, comment on cherche dedans, et ce qui s'est passé quand j'ai laissé l'agent reformuler ses propres questions."
tags: ["IA", "Agents", "Mémoire", "Recherche", "Retrieval"]
category: "Research"
coverImage: "/images/blog/sqe/cover.webp"
coverAlt: "Une question qui cherche dans une grille de mémoires enregistrées, avec une mémoire trouvée"
animation: "memory"
lang: "fr"
translation: "when-should-an-agent-search-twice"
published: true
---

Un agent IA de code peut corriger un bug aujourd'hui et ne plus du tout s'en souvenir demain. Les modèles de langage ne gardent aucun souvenir des sessions passées. Tout ce qu'ils savent de ton projet doit leur être remis sous les yeux, à chaque fois.

Cet article explique, sans jargon, ce que mon preprint [*When Does Query Expansion Help Agent Memory?*](https://arxiv.org/abs/2611.40323) a étudié et ce qu'il a trouvé. En bref : une astuce a fait économiser beaucoup d'argent, a un peu aidé, et m'a appris quelque chose que je n'attendais pas.

## Pourquoi un agent a besoin de mémoire

Un modèle ne peut lire que ce qui se trouve dans sa *fenêtre de contexte*, le texte qu'on lui donne pour l'étape en cours : ta demande, les fichiers qu'il a ouverts, la sortie des commandes qu'il a lancées. Quand la session se termine, cette fenêtre est effacée.

Les agents gardent donc une mémoire en dehors du modèle. Chaque étape est enregistrée sous forme d'une petite entrée : ce que l'agent pensait, la commande qu'il a lancée, et ce qui est revenu. En voici une vraie, tirée de mon expérience :

```
[THOUGHT] Let's check the exact test name
[ACTION]  pytest tests/test_manager.py -v | grep empty_modname
[OBSERVATION] test_raises_exception_for_empty_modname PASSED
```

La semaine suivante, quand un problème proche revient, l'agent cherche dans cette mémoire, récupère les entrées les plus utiles et les remet dans son contexte. On appelle ça la *génération augmentée par récupération*, ou RAG. Ça ne marche que si la recherche trouve la bonne entrée.

![Comment fonctionne la mémoire d'un agent, en quatre étapes : l'agent travaille, chaque étape est enregistrée, une question plus tard cherche dans la mémoire, et les meilleurs résultats reviennent au modèle](/images/blog/sqe/how-memory-works.webp "Comment fonctionne la mémoire d'un agent (schéma en anglais)")

## Le problème : les questions et les mémoires ne parlent pas la même langue

La mémoire est pleine de code, de chemins de fichiers et de sorties de terminal. Les questions de l'agent sont écrites en langage courant. « Que s'est-il passé dans le test qui vérifie un nom de module vide ? » doit retrouver une entrée qui dit `test_raises_exception_for_empty_modname PASSED`.

Il y a deux façons courantes de chercher :

1. **Chercher les mots.** On classe les entrées selon le nombre de mots qu'elles partagent avec la question, en donnant plus de poids aux mots rares. C'est rapide et simple, mais ça ne voit ni les synonymes ni le code qui nomme les choses autrement.
2. **Chercher le sens.** On transforme la question et chaque entrée en une liste de nombres qui résume de quoi elles parlent (un *embedding*), puis on prend les entrées dont les nombres sont les plus proches. Ça peut relier « empty module name » à `empty_modname` même si aucun mot n'est partagé.

On peut aussi lancer les deux et fusionner les listes. Essaie la différence toi-même :

{{figure:sqe-search}}

Dans mes tests, la recherche par sens gagnait nettement. Elle trouvait la bonne entrée dans ses cinq premiers résultats 69 fois sur 100. La recherche par mots en trouvait 30, et la fusion des deux arrivait entre les deux, à 64.

## L'idée : en cas de doute, redemander avec d'autres mots

La recherche par sens rate encore environ une fois sur trois, souvent quand la question est floue. Une solution courante est de demander au modèle de langage de réécrire la question avant de chercher : la reformuler, ou même deviner à quoi la réponse pourrait ressembler, puis chercher avec toutes ces versions. Le problème, c'est le coût. Chaque réécriture est un appel de plus au modèle, et les modèles sont facturés au *token*, à peu près un mot ou un morceau de mot qu'ils lisent ou écrivent.

Mon idée, que j'ai appelée **SQE** (selective query expansion, ou expansion sélective de la requête), était de ne réécrire que quand la première recherche semble incertaine :

{{figure:sqe-steps}}

Le chiffre « à quel point c'est sûr » est la similarité entre la question et la meilleure entrée trouvée. S'il vaut au moins 65 %, SQE garde les premiers résultats et ne dépense rien. Sinon, le modèle écrit deux reformulations et deux idées de ce à quoi l'entrée pourrait ressembler, chacune cherche dans la mémoire, et les résultats sont fusionnés pour que les entrées sur lesquelles plusieurs versions sont d'accord montent en tête. Les idées sont jetées ensuite. La mémoire elle-même ne change jamais.

La question floue de la figure est réelle. La recherche simple avait complètement raté la bonne entrée ; après les reformulations, elle revenait en troisième position.

## Comment je l'ai testé

J'ai pris de vrais journaux de travail d'agents de code qui corrigent des bugs dans des projets open source (le jeu de données public SWE-smith) et je les ai découpés en étapes comme celle du dessus. J'ai construit 8 mémoires de 5 000 étapes chacune. Pour 500 étapes dans chaque mémoire, un modèle de langage a lu l'étape et écrit une question à son sujet, sans recopier les noms de fichiers ni les codes d'erreur. Ça donne 4 000 questions, chacune avec exactement une bonne réponse.

Une recherche comptait comme réussie si cette étape précise apparaissait dans ses cinq premiers résultats. J'ai ensuite comparé la recherche par sens simple, la réécriture de chaque question, la réécriture d'une moitié tirée au hasard, et SQE.

## Est-ce que ça a aidé ?

{{figure:sqe-result}}

Deux résultats, honnêtement :

1. **Ça a fait économiser beaucoup.** SQE égalait la qualité de la réécriture systématique avec 55 % de tokens en moins, parce qu'il ne réécrivait qu'environ la moitié des questions.
2. **Ça n'a aidé qu'un peu.** Par rapport à la recherche par sens simple, SQE trouvait la bonne étape pour 0,9 question de plus sur 100. Dans le détail, il a sauvé 140 recherches et en a cassé 105. Une fois le hasard pris en compte, et le fait que j'ai fait plusieurs comparaisons, ce gain n'est pas assez solide pour être affirmé. SQE mettait aussi la bonne étape en *première* position un peu moins souvent (44,5 % contre 45,5 %).

## La surprise : incertain ne veut pas dire réparable

Le score « à quel point c'est sûr » faisait son travail dans un sens. Les recherches qu'il marquait comme incertaines étaient vraiment plus difficiles : dans une des mémoires, même après réécriture, elles trouvaient la bonne étape 62 % du temps, contre 76 % pour les recherches sûres.

Mais ce n'est pas la question qui compte. Ce qui compte, c'est de savoir si une réécriture va *réparer* une recherche donnée, et le score ne peut pas le dire. Essaie de choisir toi-même :

{{figure:sqe-gate}}

Pour cette vérification, j'ai utilisé la moitié des questions de chaque mémoire que j'avais mise de côté (2 000 au total). Réécrire réparait environ 5 recherches sur 100, en cassait environ 4 sur 100, et ne changeait rien pour les autres. Un score bas ne repérait pas de façon fiable celles qui seraient réparées. Sur les 4 000 questions, SQE ne battait pas de façon fiable une version qui choisissait les questions à réécrire **au hasard**, à la même fréquence : 69,4 % contre 68,9 %, un écart trop faible pour s'y fier.

Même un sélecteur parfait, qui saurait à l'avance quelles recherches une réécriture va réparer, n'aurait relevé le taux de réussite que d'environ 5 points. Dans ce cadre, le plafond pour bien choisir quand réécrire est bas.

## Ce que j'en retiens

1. **La recherche par sens simple est une base solide** pour la mémoire des agents. Il faut la battre avant d'ajouter quoi que ce soit de malin.
2. **Être sélectif est le bon réflexe pour le coût.** Tout réécrire double la facture pour presque aucun gain.
3. **Le vrai problème ouvert, c'est le signal.** Un bon filtre doit prédire « une réécriture va aider ici », pas seulement « cette recherche est difficile ». C'est là-dessus que je veux travailler ensuite.

Une limite à garder en tête : cette expérience mesure si l'agent *retrouve* l'étape enregistrée. Elle ne mesure pas encore si la retrouver l'aide à corriger plus de bugs.

L'article, le code et les données sont publics : [lis le preprint](https://arxiv.org/abs/2611.40323) (en anglais), ou va sur [la page de l'article](/research/sqe) pour le PDF et la citation.
