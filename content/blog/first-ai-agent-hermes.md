---
title: "How to set up your first AI agent with Hermes"
date: "2026-06-28"
description: "A practical guide to going from chatbot to autonomous agent, even if you are not a developer."
tags: ["AI", "Agents", "Hermes", "Tutorial", "Automation"]
category: "Guides"
animation: "agent"
lang: "en"
translation: "premier-agent-ia-hermes"
coverImage: "/images/blog/hermes/cover.webp"
coverAlt: "Hermes, the AI agent, connected to Telegram"
published: true
---

## What is artificial intelligence?

Artificial intelligence means giving a machine the ability to do things that normally take some form of human intelligence:

- Understand text
- Recognize an image
- Recommend content
- Write, analyze, predict or make a decision

For a lot of people it all started on November 30, 2022, when OpenAI launched ChatGPT. Within days, millions of people found out what it feels like to talk to an intelligent machine.

Under the hood, the technology goes back to 2017. Researchers at Google published a paper called *Attention Is All You Need*, which introduced the **Transformer** architecture. Every model we use today is built on it.

---

## The age of AI agents

Since 2024, AI no longer just answers questions. It has started to **carry out tasks** with tools.

Here is the difference:

| Chatbot | AI agent |
|---|---|
| Answers questions | Receives a goal |
| Gives ideas | Plans the steps |
| The human does the work | Uses tools |
| | Takes actions on its own |

A chatbot is an assistant. An agent is someone who does the job for you.

---

## The stack we will use

Agents do not work alone. They need connected tools to act in the real world. Here is what we will set up:

- **Hermes**: our main agent. It receives a goal, picks the right tools and gets it done without you stepping in at every stage.
- **Oh My Hermes**: the planning layer that orchestrates what Hermes does.
- **OpenAI API**: to generate images and text.
- **Supabase**: our database.
- **Vercel**: deployment. One command and it is live.
- **SeedDance**: to generate videos.
- **Buffer**: to post on social media automatically.
- **GitHub**: for the code and the Vercel deployment pipeline.
- **Hyperframes**: for visual workflows.

---

## Install Hermes

### What exactly is Hermes?

Hermes is an autonomous AI agent. It is what people call a **harness**: you take an LLM, connect tools around it, and now it can chain actions on its own.

What sets it apart is how it handles **memory**. It learns by creating *skills*, procedures it can reuse the next time it has to do the same thing.

There are other agents like OpenClaw or OpenHuman, but this guide sticks with Hermes.

---

### Where should the agent run?

> ⚠️ Agents can take actions that cannot be undone. That is why we recommend not running them on your personal computer, except for testing.

For real use you want a **VPS**, a server in the cloud. The agent runs there, it is available around the clock, and your own machine is not affected.

Two options I recommend:

**Hostinger**: one-click deploy from their marketplace.\
👉 [hostinger.com/applications/hermes-agent](https://www.hostinger.com/applications/hermes-agent)\
About $14 a month, or about $5.80 a month billed yearly.

**Hetzner**: much cheaper, no commitment, but you do the setup yourself.\
👉 [hetzner.com/cloud/cost-optimized](https://www.hetzner.com/cloud/cost-optimized)\
From €6 a month (about 4,000 XOF).

On Hostinger, pick the Hermes Agent offer, choose a VPS plan and check out:

![Hermes Agent page on Hostinger](/images/blog/hermes/hostinger.webp "The one-click Hermes Agent offer on Hostinger")

![Hostinger VPS plans](/images/blog/hermes/hostinger-plans.webp "The KVM 2 plan is plenty")
![Hostinger cart](/images/blog/hermes/hostinger-cart.webp "The cart, with Hermes Agent pre-installed")

On Hetzner, take a Cloud server from the cost-optimized range:

![Hetzner Cloud servers](/images/blog/hermes/hetzner.webp "Hetzner Cloud servers, from €6 a month")

To connect to your server after buying it, these videos walk through each step:

- Hetzner: [youtube.com/watch?v=RP8ejknhrcE](https://www.youtube.com/watch?v=RP8ejknhrcE)
- Hostinger: [youtube.com/watch?v=TkT_B_S6wNY](https://www.youtube.com/watch?v=TkT_B_S6wNY)

> Just want to try it locally? Skip straight to the next step.

---

### Installation

Two ways to do it:

**Desktop app**: download it from the website.
👉 [hermes-agent.nousresearch.com](https://hermes-agent.nousresearch.com/)

**Terminal**: once you are connected to your server, paste this:

```bash
curl -fsSL https://hermes-agent.nousresearch.com/install.sh | bash
```

![Installing Hermes in the terminal](/images/blog/hermes/install.webp "The script checks Python, Git and Node.js, then installs Hermes")

> You can also ask **Claude Code** to do the whole installation for you. 🙈

---

### Choose your LLM

Hermes needs an LLM to work. A few options:

- Host the model locally: possible, but it eats disk space
- **OpenRouter**: access to many models online 👉 [openrouter.ai](https://openrouter.ai)
- Your ChatGPT or Claude subscription, if you have one
- **Nous Research**: the team behind Hermes, from $20 a month

I use **DeepSeek v3 through OpenRouter**. It is very good and much cheaper.

![Choosing a model provider](/images/blog/hermes/provider.webp "During setup, Hermes asks which provider to use")
![OpenRouter](/images/blog/hermes/openrouter.webp "OpenRouter gives you 400+ models with a single key")

---

### Connect Telegram

By default you talk to Hermes through the app or the terminal. You can also connect it to Telegram, Discord and others. I recommend one of those two.

Let's set up **Telegram**. In the list of platforms, tick Telegram with Space and confirm with Enter:

![Choosing platforms](/images/blog/hermes/platforms.webp "Hermes can talk on more than twenty platforms")

**1. Create a bot**

Message **@BotFather** on Telegram, type `/newbot`, give it a name, then a username that ends in `bot`. It gives you a **bot token**. Copy it.

![Creating the bot with BotFather](/images/blog/hermes/botfather.webp "/newbot, a name, a username ending in bot, and BotFather hands you the token")

**2. Give the token to Hermes**

Paste the token into the field in the Hermes setup and confirm.

![Telegram token in Hermes](/images/blog/hermes/telegram-token.webp "Choose option 2 (Manual) and paste the token")
![Telegram service installed](/images/blog/hermes/telegram-done.webp "Hermes installs the service and starts it at boot")

**3. Pick the tools**

Keep the defaults to start.

![Configuring tools](/images/blog/hermes/tools.webp "The default tools are enough to start")

**4. Check it works**

Send your bot a message on Telegram. It asks for a code: just copy the command into your terminal.

![Pairing code in Telegram](/images/blog/hermes/telegram-pairing.webp "The bot gives you a pairing command to run in the terminal")

🎉 That's it, the agent is running.

---

## Install Oh My Hermes

[Oh My Hermes](https://github.com/Salomondiei08/oh-my-hermes) is a planning workflow that makes Hermes far more structured. Don't forget to give the repo a ⭐!

![The Oh My Hermes repository on GitHub](/images/blog/hermes/oh-my-hermes.webp "Oh My Hermes on GitHub")

Installing it is really simple. Just send this to your agent:

```
Install Oh My Hermes on this project.
1. Clone the repo: git clone https://github.com/salomondiei08/oh-my-hermes /tmp/oh-my-hermes
2. Run the installer: bash /tmp/oh-my-hermes/install.sh
3. Bootstrap this project: bash /tmp/oh-my-hermes/scripts/bootstrap.sh
4. Verify everything installed: bash /tmp/oh-my-hermes/scripts/verify.sh
Then tell me what's missing and what I need to fill in.
```

It handles the rest on its own.

---

## Connect your tools

Your agent only needs access. It works out how to use each tool by itself.

| Need | Tool | Link |
|---|---|---|
| Image generation | OpenAI API | [platform.openai.com/api-keys](https://platform.openai.com/settings/organization/api-keys) |
| Social posting | Buffer | [buffer.com/api](https://buffer.com/api) |
| Video generation | SeedDance or Google Veo | n/a |
| Email | Gmail or SMTP | n/a |

Give it the keys and it does the work.

---

Thanks for following along. The next step is to give it a real goal and see what it does.
