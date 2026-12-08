---
title: "J'ai testé le compilateur C écrit par une IA (il compile le noyau Linux, mais pas mon code de première année)"
date: "2026-02-14"
description: "J'ai testé le compilateur C écrit par l'IA d'Anthropic sur un vieux projet C de ma première année d'université : ce qui a marché, ce qui a cassé, et pourquoi Docker m'a aidé."
tags: ["IA", "Compilateurs", "Rust", "C", "Docker", "Anthropic"]
category: "Experiments"
animation: "compiler"
lang: "fr"
translation: "i-tried-the-ai-generated-c-compiler-it-compiled-the-linux-kernel-but-not-my-freshman-code"
published: true
---

Anthropic a publié un [compilateur C écrit entièrement par Claude Opus 4.6](https://www.anthropic.com/engineering/building-c-compiler). Seize instances de Claude ont travaillé en parallèle pendant deux semaines, ont écrit 100 000 lignes de Rust, ont dépensé 20 000 $ de crédits d'API, et le résultat sait compiler le noyau Linux.

Je voulais savoir ce qu'il ferait avec quelque chose de beaucoup plus petit, alors je l'ai essayé sur un projet C de ma première année d'université. Ça ne s'est pas bien passé sur mon Mac, et j'ai appris plus de ces échecs que d'une compilation sans accroc.

{{figure:ccc-numbers}}

## Ce qu'est CCC

Le dépôt s'appelle [CCC, Claude's C Compiler](https://github.com/anthropics/claudes-c-compiler). C'est une chaîne de compilation complète, avec son propre frontend, une représentation intermédiaire en SSA, un optimiseur, un générateur de code, un assembleur et un éditeur de liens. Il vise x86-64, i686, AArch64 et RISC-V.

D'après l'article d'Anthropic, il compile PostgreSQL, SQLite, Redis, FFmpeg et QEMU, passe 99 % de la suite de tests « torture » de GCC, et peut compiler et lancer Doom. Je n'attendais pas ça d'un code écrit par une IA.

## Mon test : un projet d'algorithmique de première année

J'ai utilisé un vieux [projet d'algorithmes en C de ma première année](https://github.com/Salomondiei08/Algorithm). C'est du code d'étudiant ordinaire qui appelle la bibliothèque standard. Si CCC gérait le noyau Linux, je me disais qu'il gérerait ça.

J'ai suivi quatre étapes :

1. Compiler le compilateur avec Rust et Cargo.
2. Compiler mon code avec `gcc`, pour vérifier que le projet lui-même allait bien.
3. Essayer `ccc-arm` directement sur macOS.
4. Passer à Docker quand ça a échoué.

La figure ci-dessous te laisse choisir chaque configuration que j'ai testée et voir ce qui s'est passé.

{{figure:ccc-tries}}

## Sur macOS : les en-têtes manquent

Avec `gcc`, le projet a compilé tout de suite, comme on peut l'attendre d'un compilateur qui a plus de 40 ans derrière lui.

Avec `ccc-arm` sur mon Mac Apple Silicon, ça a échoué immédiatement. Il ne trouvait ni `stdio.h`, ni `stdlib.h`, ni aucun autre en-tête standard.

C'est voulu. CCC attend un système Linux, avec des en-têtes système et des chemins de bibliothèques à la façon de Linux. macOS range ses en-têtes et ses bibliothèques dans son propre SDK, là où CCC ne regarde pas.

## Dans Docker : la compilation marche, l'édition de liens non

Dans un conteneur Linux ARM64, le compilateur tournait et trouvait les en-têtes. Puis l'édition de liens a échoué. Mon code appelle des fonctions de la bibliothèque standard comme `printf`, `scanf` et `system`, et l'éditeur de liens de CCC n'arrivait pas à les résoudre.

Ce qui a marché, c'est de couper le travail en deux : compiler les fichiers objets avec `ccc-arm`, puis les lier avec `gcc`. Comme ça, mon programme a été construit et a tourné.

## Le mauvais binaire

Même sur le bon système, le mauvais binaire de CCC casse tout. Mon conteneur était en Linux ARM64. Le binaire `ccc` par défaut vise x86-64, donc si tu l'utilises là par erreur, tu obtiens des fichiers objets pour la mauvaise architecture et ils refusent d'être liés. La solution est d'utiliser `ccc-arm` sur ARM et `ccc` sur x86-64, mais l'erreur est facile à faire, et CCC ne te prévient pas.

## Là où il reste derrière GCC

D'après mon propre test :

1. **Plateformes.** GCC tourne partout. CCC ne tourne que sous Linux pour l'instant, donc sur macOS ou Windows il te faut une VM ou un conteneur.
2. **En-têtes.** GCC sait où tout se trouve. CCC avait parfois besoin qu'on lui passe les chemins d'include à la main, même sous Linux.
3. **Édition de liens.** L'éditeur de liens de CCC n'arrivait pas à lier mon petit projet sans aide, donc j'ai utilisé `gcc` pour la dernière étape.
4. **Architecture.** GCC pardonne beaucoup. CCC produit des fichiers objets impossibles à lier si tu prends la variante de la mauvaise plateforme.
5. **Confort.** GCC a des décennies de finition. CCC fait l'effet du prototype de recherche qu'il est. Les messages d'erreur étaient corrects, mais tout le processus demandait plus d'attention de ma part.

## Pourquoi c'est quand même impressionnant

J'ai eu besoin de Docker et d'une compilation et d'une édition de liens séparées, et GCC reste le meilleur outil pour du vrai travail. Mais CCC est une implémentation écrite de zéro par une IA, sans accès à internet pendant le développement et sans copier le code source de GCC.

J'ai été surpris qu'il marche tout court, et encore plus surpris qu'il compile PostgreSQL et le noyau Linux.

## Comment l'essayer

Ce qui a marché pour moi :

1. **Utilise Linux.** Docker, WSL ou une VM, tout va bien. macOS et Windows en natif, non.
2. **Compile en mode release.** Les builds de debug sont plus lents et plus buggés.
3. **Prends la bonne architecture.** `ccc-arm` dans un conteneur ARM, `ccc` dans un conteneur x86-64.
4. **Passe les chemins d'include si besoin.** CCC peut ne pas trouver les en-têtes tout seul.
5. **Lie avec GCC si l'éditeur de liens de CCC échoue.** Compile avec CCC, lie avec `gcc`.

## Ce que ça montre sur le développement par IA

Anthropic a construit CCC pour voir jusqu'où le développement autonome par IA peut aller. Ils ont fait tourner 16 instances de Claude avec peu d'intervention humaine. Chacune choisissait des tâches, écrivait du code, déboguait et poussait ses changements toute seule. Les humains écrivaient surtout des tests et regardaient. Je trouve ça excitant, et un peu inquiétant.

Le compilateur a des limites claires. Le code qu'il produit est plus lent que celui de GCC avec les optimisations désactivées. Le Rust est correct mais pas au niveau d'un expert, et certaines fonctionnalités appellent encore GCC en coulisses. Mais il marche, et une IA l'a construit en deux semaines.

## Faut-il l'utiliser ?

Pour du vrai travail, non. Utilise GCC ou Clang : ils sont plus rapides, tournent sur plus de systèmes, sont mieux testés, et sont maintenus par des gens qui tiennent à la rétrocompatibilité.

Pour voir à quoi ressemble une infrastructure de compilation écrite par une IA, oui. Clone le dépôt, prends un petit projet C et regarde jusqu'où tu arrives. Fais-le dans Docker.

---

**Ressources :**
- [CCC sur GitHub](https://github.com/anthropics/claudes-c-compiler)
- [L'article d'Anthropic : Building a C compiler with agent teams](https://www.anthropic.com/engineering/building-c-compiler) (en anglais)
- [Mon projet de test (algorithmes de première année)](https://github.com/Salomondiei08/Algorithm)
