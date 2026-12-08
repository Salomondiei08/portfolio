---
title: "Comprendre les transformers : un guide visuel"
date: "2024-01-20"
description: "Comment un transformer lit une phrase : tokens, auto-attention, requêtes et clés, têtes d'attention et positions, avec des figures interactives à manipuler."
tags: ["IA", "Transformers", "Deep Learning", "Tutoriel"]
category: "Guides"
animation: "attention"
lang: "fr"
translation: "understanding-transformers"
published: true
---

Tous les grands modèles de langage que tu as utilisés, de ChatGPT à Claude en passant par Llama, sont des transformers. L'architecture vient d'un article de Google de 2017, [*Attention Is All You Need*](https://arxiv.org/abs/1706.03762), et presque toute l'IA moderne est construite dessus.

Ce guide explique comment un transformer lit une phrase, une idée à la fois. Chaque partie a une figure que tu peux manipuler. Tu n'as besoin d'aucune maths au-delà de la multiplication pour suivre.

## Ce que le modèle essaie de faire

Un modèle de langage fait une seule chose : à partir d'un texte, il prédit le morceau de texte suivant. Demande-lui de compléter « La capitale de la France est » et il donne une probabilité à chaque mot suivant possible, avec « Paris » tout en haut. Il écrit une réponse entière en répétant cette étape, un mot à la fois.

Le modèle ne voit pas directement les mots. Le texte est d'abord découpé en **tokens**, des mots entiers ou des morceaux de mots, et chaque token devient une liste de nombres qu'on appelle un **embedding** (plongement). Dans GPT-2, la plus petite version utilise 768 nombres par token. Les mots de sens proche finissent avec des listes de nombres proches.

L'entrée est donc une rangée de vecteurs, un par token. Le problème, c'est que chaque vecteur ne connaît que son propre token. Le vecteur de « avocat » est le même que la phrase parle d'un fruit ou d'un tribunal. Le modèle doit mélanger des informations venant du reste de la phrase avant de pouvoir comprendre un seul de ses mots.

## Lire un mot à la fois

Avant les transformers, l'outil standard pour le texte était le réseau de neurones récurrent (RNN). Un RNN lit la phrase de gauche à droite et transporte un résumé avec lui, qu'il met à jour après chaque mot.

Ça pose deux problèmes. L'information du début d'une longue phrase s'efface avant que le réseau arrive à la fin, donc il a du mal à relier des mots éloignés. Et il est lent à entraîner, parce que chaque mot doit attendre que le précédent soit traité. Impossible de répartir le travail sur des milliers de cœurs de GPU.

## L'auto-attention : chaque mot regarde tous les autres

Un transformer abandonne le résumé qu'on transporte. Il laisse chaque mot regarder directement tous les autres mots de la phrase, tous en même temps, et décider combien prendre de chacun. C'est l'**auto-attention** (self-attention).

L'exemple classique est un pronom. Dans « L'animal n'a pas traversé la rue parce qu'il était trop fatigué », le pronom désigne l'animal. Change un mot, « ...parce qu'elle était trop large », et il désigne la rue. Pour comprendre le pronom, le modèle doit regarder le reste de la phrase. Appuie sur un mot pour voir à quoi il fait attention, puis change le dernier mot.

{{figure:attn-explorer}}

Après l'attention, le vecteur du pronom n'est plus seulement le vecteur du pronom. C'est un mélange qui contient beaucoup d'« animal » (ou de « rue »), donc les couches suivantes savent à quoi il renvoie.

## Requêtes, clés et valeurs

Comment un mot décide-t-il quoi regarder ? Le vecteur de chaque token est multiplié par trois matrices apprises, ce qui lui donne trois nouveaux vecteurs :

1. Une **requête** (query) : ce que ce mot cherche.
2. Une **clé** (key) : ce que ce mot offre aux autres.
3. Une **valeur** (value) : l'information qu'il transmet si quelqu'un le regarde.

Un moteur de recherche est une bonne comparaison. Ta requête est comparée à la clé de chaque document, les meilleures correspondances reçoivent le plus de poids, et ce que tu lis, c'est leur contenu, les valeurs.

Pour un mot, l'attention se fait en quatre étapes. On prend sa requête et on calcule un produit scalaire avec la clé de chaque mot, ce qui donne un score. On divise les scores par la racine carrée de la taille des vecteurs. On transforme les scores en poids avec le softmax, pour qu'ils soient positifs et fassent 1 au total. Puis on additionne les valeurs de tous les mots, pondérées. La figure ci-dessous le fait avec trois mots et de tout petits vecteurs, pour que tu puisses vérifier chaque nombre.

{{figure:attn-math}}

Pourquoi diviser par la racine carrée ? Avec 64 nombres par vecteur, les produits scalaires peuvent devenir grands. Le softmax met alors presque tout le poids sur un seul mot, et les gradients qui servent à l'entraînement deviennent minuscules. Diviser par √64 = 8 garde les scores dans une plage où le softmax répartit encore le poids.

En code, tout tient en quelques lignes de PyTorch. Tous les mots sont traités d'un coup, en une multiplication de matrices :

```python
import math
import torch
import torch.nn.functional as F

def self_attention(Q, K, V, mask=None):
    # Q, K, V: (batch, tokens, d_k)
    d_k = Q.size(-1)
    scores = Q @ K.transpose(-2, -1) / math.sqrt(d_k)  # (batch, tokens, tokens)
    if mask is not None:
        scores = scores.masked_fill(mask == 0, float("-inf"))
    weights = F.softmax(scores, dim=-1)  # chaque ligne fait 1 au total
    return weights @ V
```

La matrice `scores` a une ligne par mot et une colonne par mot : c'est exactement la grille « qui regarde qui » de la première figure.

## L'attention multi-têtes

Un passage d'attention donne à chaque mot une seule façon de mélanger les autres. Mais une phrase contient plusieurs types de relations en même temps : quel mot venait juste avant, à quel nom un verbe se rattache, à quoi renvoie un pronom.

Un transformer fait donc tourner plusieurs attentions en parallèle, appelées **têtes**, chacune avec ses propres matrices de requête, de clé et de valeur. L'article original utilisait 8 têtes par couche, chacune travaillant sur 64 nombres. Chaque tête apprend à chercher quelque chose de différent, et leurs sorties sont recollées ensemble.

{{figure:attn-heads}}

Personne ne dit à une tête dans quoi se spécialiser. Les motifs sortent de l'entraînement. Les chercheurs qui inspectent des modèles entraînés trouvent bien des têtes qui suivent le token précédent, des têtes qui relient les pronoms aux noms, et beaucoup d'autres qui font des choses difficiles à nommer.

## Où est chaque mot ?

L'attention a un angle mort : elle traite la phrase comme un ensemble, sans ordre. Mélange les mots et chacun voit toujours les mêmes autres mots avec les mêmes scores. « Le chien mord l'homme » et « L'homme mord le chien » auraient l'air identiques.

La solution est d'ajouter une information de position à l'embedding de chaque token avant la première couche. L'article original utilisait des **encodages de position sinusoïdaux** : pour chaque position, une liste d'ondes sinus et cosinus à différentes fréquences. Les ondes rapides distinguent les positions proches, les ondes lentes les positions éloignées.

{{figure:attn-position}}

Beaucoup de modèles récents, dont Llama, utilisent une variante appelée rotary position embeddings (RoPE), qui fait tourner les requêtes et les clés d'un angle qui dépend de la position. L'idée reste la même : le modèle reçoit un signal qui lui permet de savoir où est chaque mot et à quelle distance sont deux mots.

## Un bloc de transformer

L'attention est la partie la plus connue, mais une couche de transformer, ou **bloc**, a deux parties :

1. **L'auto-attention multi-têtes**, où les mots échangent de l'information.
2. **Un réseau feed-forward**, un petit réseau de neurones appliqué à chaque mot séparément, où le modèle traite ce qu'il a récolté.

Chaque partie a une **connexion résiduelle**, c'est-à-dire que sa sortie est ajoutée à son entrée au lieu de la remplacer, et une **normalisation de couche** qui garde les nombres dans une plage stable. Les deux rendent possible l'entraînement de piles très profondes.

Ensuite, on empile les blocs. Le modèle original avait 6 couches dans son encodeur et 6 dans son décodeur. GPT-3 en a 96. Les premières couches s'occupent plutôt de la grammaire et des mots proches ; les dernières construisent un sens plus abstrait.

## Pourquoi il ne regarde qu'en arrière

Les modèles derrière les chatbots, comme GPT, n'utilisent que la moitié décodeur du modèle original. Comme ils génèrent du texte de gauche à droite, un mot ne doit pas voir les mots qui le suivent pendant l'entraînement, sinon prédire le mot suivant serait trivial.

Un **masque causal** s'en charge : les scores d'attention de toutes les positions suivantes sont mis à moins l'infini avant le softmax, donc leurs poids tombent à zéro. C'est l'argument `mask` dans le code plus haut.

Le masque rend aussi l'entraînement efficace. Une seule phrase de 1 000 tokens donne au modèle 1 000 prédictions du mot suivant pour apprendre, et elles sont toutes calculées en un seul passage.

## Pourquoi les transformers passent à l'échelle

L'attention de tous les mots est calculée d'un coup, sous forme de grandes multiplications de matrices, et c'est exactement ce pour quoi les GPU sont faits. C'est ce qui a permis aux chercheurs d'entraîner sur beaucoup plus de texte que les RNN ne l'auraient jamais permis, et les modèles plus gros entraînés sur plus de données ont continué à s'améliorer.

Le prix à payer, c'est que chaque mot regarde tous les autres, donc la grille d'attention grandit avec le carré de la longueur du texte. Doubler le contexte rend cette partie quatre fois plus chère. Une bonne partie de la recherche actuelle, et beaucoup du travail d'ingénierie derrière les longues fenêtres de contexte, sert à rendre ça moins cher.

## Pas seulement du texte

La même architecture marche sur tout ce qu'on peut découper en tokens. Les Vision Transformers (ViT) découpent une image en carrés de 16 pixels sur 16 et traitent chaque carré comme un token. CLIP utilise des transformers pour relier images et texte. Whisper en utilise un pour transformer la parole en texte. Une fois que l'entrée est une rangée de vecteurs, l'attention se moque de leur origine.

## Pour aller plus loin

1. [*Attention Is All You Need*](https://arxiv.org/abs/1706.03762), l'article original de 2017 (en anglais).
2. [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/) de Jay Alammar, la meilleure explication visuelle que je connaisse (en anglais).
3. [Let's build GPT: from scratch, in code, spelled out](https://www.youtube.com/watch?v=kCc8FmEb1nY) d'Andrej Karpathy, une vidéo de deux heures où tu écris toi-même un petit transformer (en anglais).
