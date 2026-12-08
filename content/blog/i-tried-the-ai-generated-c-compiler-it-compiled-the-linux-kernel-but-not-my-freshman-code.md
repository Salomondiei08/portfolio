---
title: "I Tried the AI-Generated C Compiler (It Compiled the Linux Kernel, But Not My Freshman Code)"
date: "2026-02-14"
description: "I tested Anthropic's AI-written C compiler on an old C project from my first year of university: where it worked, where it broke, and why Docker helped."
tags: ["AI", "Compilers", "Rust", "C", "Docker", "Anthropic"]
category: "Experiments"
animation: "compiler"
lang: "en"
translation: "compilateur-c-ecrit-par-ia"
published: true
---

Anthropic published a [C compiler written entirely by Claude Opus 4.6](https://www.anthropic.com/engineering/building-c-compiler). Sixteen Claude instances worked in parallel for two weeks, wrote 100,000 lines of Rust, spent $20,000 in API credits, and the result can build the Linux kernel.

I wanted to know what it would do with something much smaller, so I tried it on a C project from my first year of university. It did not go smoothly on my Mac, and I learned more from the failures than I would have from a clean run.

{{figure:ccc-numbers}}

## What CCC is

The repository is called [CCC, Claude's C Compiler](https://github.com/anthropics/claudes-c-compiler). It is a complete toolchain, with its own frontend, an SSA-based intermediate representation, an optimizer, a code generator, an assembler and a linker. It targets x86-64, i686, AArch64 and RISC-V.

According to Anthropic's post, it compiles PostgreSQL, SQLite, Redis, FFmpeg and QEMU, passes 99% of the GCC torture test suite, and can compile and run Doom. I did not expect that from AI-written code.

## My test: a first-year algorithms project

I used an old [C algorithms project from my first year](https://github.com/Salomondiei08/Algorithm). It is ordinary student code that calls the standard library. If CCC could handle the Linux kernel, I assumed it would handle this.

I went through four steps:

1. Built the compiler with Rust and Cargo.
2. Compiled my code with `gcc`, to check that the project itself was fine.
3. Tried `ccc-arm` directly on macOS.
4. Moved to Docker when that failed.

The figure below lets you pick each setup I tried and see what happened.

{{figure:ccc-tries}}

## On macOS: missing headers

With `gcc`, the project compiled straight away, as you would expect from a compiler with more than 40 years behind it.

With `ccc-arm` on my Apple Silicon Mac, it failed at once. It could not find `stdio.h`, `stdlib.h` or any other standard header.

This is how CCC is designed. It expects a Linux system, with Linux-style system headers and library paths. macOS keeps its headers and libraries in its own SDK, in places CCC does not look.

## In Docker: compiling works, linking does not

Inside an ARM64 Linux container, the compiler ran and found the headers. Then linking failed. My code calls standard library functions such as `printf`, `scanf` and `system`, and CCC's linker could not resolve them.

What worked was splitting the job: compile the object files with `ccc-arm`, then link them with `gcc`. With that, my program built and ran.

## Picking the wrong binary

Even on the right operating system, the wrong CCC binary breaks the build. My container was ARM64 Linux. The default `ccc` binary targets x86-64, so if you use it there by mistake, you get object files for the wrong architecture and they refuse to link. The fix is to use `ccc-arm` on ARM and `ccc` on x86-64, but it is an easy mistake to make, and CCC does not warn you.

## Where it fell short of GCC

From my own test:

1. **Platforms.** GCC runs everywhere. CCC runs on Linux only for now, so on macOS or Windows you need a VM or a container.
2. **Headers.** GCC knows where everything is. CCC sometimes needed include paths passed by hand, even on Linux.
3. **Linking.** CCC's linker could not link my small project without help, so I used `gcc` for the last step.
4. **Architecture.** GCC is forgiving here. CCC produces object files that will not link if you pick the variant for the wrong platform.
5. **Workflow.** GCC has decades of polish. CCC feels like the research prototype it is. The error messages were fine, but the whole process needed more attention from me.

## Why it is still impressive

I needed Docker and a split compile and link step, and GCC is the better tool for real work. Still, CCC is a clean-room implementation written by an AI with no internet access during development and no copying from GCC's source code.

I was surprised it works at all, and more surprised that it builds PostgreSQL and the Linux kernel.

## How to try it

What worked for me:

1. **Use Linux.** Docker, WSL or a VM are all fine. Native macOS and Windows are not.
2. **Build in release mode.** Debug builds are slower and buggier.
3. **Match your architecture.** Use `ccc-arm` in an ARM container and `ccc` in an x86-64 one.
4. **Pass include paths if needed.** CCC may not find the headers on its own.
5. **Link with GCC if the CCC linker fails.** Compile with CCC, link with `gcc`.

## What it shows about AI development

Anthropic built CCC to see how far autonomous AI development can go. They ran 16 Claude instances with little human intervention. Each one picked tasks, wrote code, debugged and pushed changes on its own. The humans mostly wrote tests and watched. I find that exciting and a little unsettling.

The compiler has clear limits. Its output is slower than GCC's with optimizations turned off. The Rust is reasonable but not expert level, and some features still call GCC under the hood. But it works, and an AI built it in two weeks.

## Should you use it?

For real work, no. Use GCC or Clang: they are faster, run on more systems, are better tested, and are maintained by people who care about backwards compatibility.

To see what AI-written compiler infrastructure looks like, yes. Clone the repository, pick a small C project and see how far you get. Do it in Docker.

---

**Resources:**
- [CCC on GitHub](https://github.com/anthropics/claudes-c-compiler)
- [Anthropic's post: Building a C compiler with agent teams](https://www.anthropic.com/engineering/building-c-compiler)
- [My test project (first-year algorithms)](https://github.com/Salomondiei08/Algorithm)
