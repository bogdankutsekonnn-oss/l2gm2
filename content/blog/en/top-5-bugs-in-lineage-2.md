---
title: 'Top 5 Bugs in Lineage 2: From Macros to Walking Through Castles'
description: 'A look at the five most famous Lineage 2 (L2) bugs: auto-hunting via C2 macros, walking through castle gates, enchanting on cost, the Might vs Cancel bug, and Prelude C-crystals.'
category: 'Articles'
image: '/images/blog/top-5-bagov-v-lineage-2-v2.jpg'
date: 2026-06-03
slug: 'top-5-bugs-in-lineage-2'
translationKey: 'top-5-bagov-v-lineage-2'
faq:
  - q: 'What is the most famous bug in the history of Lineage 2?'
    a: 'The most influential was the repeated crystallization bug with composite armor in the Prelude update (September 2003). Players bought composite armor in Luxor for C-crystals, broke it down, and received twice as many crystals as they had spent. In a few hours one could amass up to 400 million adena. With the upcoming release of Lineage 2, the situation even briefly affected NCsoft''s stock.'
  - q: 'How did the macro bug in C2 work?'
    a: 'In August 2004, C2 introduced the macro system. Players discovered that one macro could trigger another, so macros could be looped with each other infinitely — essentially giving legal 24/7 auto-hunting. Before that, automation was only possible through banned bot programs. The bug was quickly noticed and a loop check was added, but by that time the economy had already received a huge influx of resources.'
  - q: 'Could you walk through closed castle gates in Interlude?'
    a: 'Yes. T4 Interlude had a geodata bug: the algorithm checked the angle of the character''s movement vector relative to the plane of the door but did not account for the fact that double gates have edges. If you walked exactly through the center between the two leaves strictly perpendicular, the check ran against the edge, and the algorithm let the character through. This bug was used to capture empty castles without breaking a single object.'
  - q: 'Why was enchanting skills on cost profitable?'
    a: 'When enchanting a skill on cost, the skill''s level rose after every enchant, whereas with the other variants it rose every three enchants. Already at +10 cost a skill reached level 85 and maximum resistance to Cancel. This gave a huge advantage in PvP and was considered a "master''s secret", although in essence it was a developer typo in the values file.'
  - q: 'Did Might actually protect against Cancel from mobs?'
    a: 'Yes, on C4 it worked — not as a feature, but as a bug. The code of old mobs was never given the Check Magic 2 check used by the updated Cancel skill. The algorithm returned the default value (0), which corresponded to the Abnormal Type "Physical Attack Up" — that is, Might. So Might really did protect against Cancel from almost all mobs. The exceptions were two mobs whose check was updated to Bleed in C4.'
  - q: 'Which leak is considered the worst incident in the history of Lineage 2?'
    a: 'The leak of May 11, 2005 on the Korean servers. After a routine patch, the developers forgot to encrypt part of the client files. Simply viewing one file revealed the logins and passwords of tens of thousands of players — first of all those who played from internet cafes. A massive wave of account thefts followed. In the end, NCsoft paid the victims compensation equal to about 3.5 monthly subscriptions.'
---

The history of [Lineage 2](/en/) is not only chronicles, classes, and epics. It is also a history of mistakes: some bugs broke server economies, others allowed castles to be captured without a single shot, and others unofficially became **"features"** and were simply considered part of the experience of veteran players. On private servers some of them still work to this day — and many players have no idea that their "secret of mastery" is actually a typo in code from 2004.

In this article we will break down **the five most famous bugs** in the history of Lineage 2 plus one bonus — an incident with a leak of logins and passwords that went down in history as the worst in terms of security. All cases are based on materials long since publicly analyzed by the community, above all by Master Toma himself.

## #1. A Macro Inside a Macro — Legal Auto-Hunting (C2, 2004)

**When:** August 11, 2004, Korean servers. **Chronicle:** C2.

Before C2, any automation in Lineage 2 went through banned bot programs — the developers fought them, periodically rolling out bans and anti-cheat checks. But in C2, NCsoft themselves rolled out a **macro** system designed to simplify routine actions: repeated attacks, consumable use, target switching.

The most attentive users quickly noticed: **one macro can trigger another**. And if macro A triggers macro B, and macro B triggers macro A again, you get an **infinite loop**. The character works by itself, without the player's involvement, and formally uses no forbidden program — it simply uses built-in game mechanics.

This coincided with the introduction of the **Manor** system — resource production. The possibility of around-the-clock legal farming crushed the already unstable server economies. RMT turnover grew sharply: characters farmed by themselves, sleeping and working at once, while resources and adena flowed to the black market.

NCsoft eventually added a check against macro looping, but by that time the server had already choked on the influx of adena, resources, and those very **"first millionaires"**, who gained a basic advantage they rode for years afterward. It was the first case in the history of Lineage 2 when **a legal game feature did more for RMT growth than all the "illegal" bots combined**.

## #2. Walking Through the Double Gates of a Castle (T4 Interlude)

**Chronicle:** [Interlude](/en/chronicle/interlude/) T4 and, presumably, later.

One of the most elegant bugs in the history of the game — capturing a castle **without breaking a single door**. To understand how it worked, you need to know a little about how the client and server are built.

### What Geodata Is and Why Doors Are a Special Case

**Geodata** is an obstacle map the server uses to determine the possible directions of movement from every square of the map. It is generated in advance and **only from static objects**: walls, rocks, permanent obstacles.

Doors are a problem: they can be **open, closed, or broken**. They cannot be fixed in the geodata — their state is dynamic. That is why the server handles passage through doors with separate algorithms: it checks the angle of the character's movement relative to the plane of the door, computes orthogonal projections, and decides whether the player can pass.

For **single-leaf** doors this worked correctly. No matter at what angle you crossed the door, the algorithm understood: if it is closed, you cannot pass.

### Where the Algorithm Broke

The problem arose with the **double gates of a castle**. The developers relied on simple logic: "it is impossible to cross a door while moving parallel to it". That is true. But they did not account for the fact that **the leaves themselves have thickness** — they have edges. And between the leaves of double gates, even without a visible gap, there is a conditional "center".

If a player walked exactly through the center between the leaves **strictly perpendicular** to the gates, the algorithm began to compute his movement relative to the **edges of the leaves** rather than their main planes. Along the edges the character moved **tangentially** — and the algorithm treated such movement as "parallel to the door, no further checks needed, you cannot pass anyway".

Except you could, in fact, pass — right through the very center.

As a result, the player held movement strictly toward the gates, hit the right pixel, and calmly walked through. After that — the standard procedure of capturing an empty castle, without a single hit on the doors and without a noisy siege.

This bug was especially prized on [Interlude](/en/chronicle/interlude/) servers: the value of a castle with its farms and taxes in Interlude was enormous, and the ability to take it without a fight turned tactical play into a pure exploit.

## #3. Enchanting on Cost — the Road to a Level 85 Skill

**Chronicle:** T4 Interlude.

The arrival of **skill enchanting** in T4 is linked to what is probably **the longest-living bug in the history of the game**. On many servers it still works to this day, and some players consider it not a bug but "experience and understanding of the game".

### How Enchanting Was Supposed to Work

When you enchant a skill, its level rises. For buffs this is critical: the higher the level of the effect, the **higher the resistance to Cancel** — the chance that the enemy will fail to strip your buff.

The developers' logic: the skill's level should rise **every three enchant levels**. That is:

- Enchant a skill to +1 → level 76 of the skill.
- At +4 → level 77.
- At +7 → level 78.
- And so on up to the maximum at +30 — that is level 85.

This three-enchant step appeared for a simple reason: originally NCsoft planned 10 enchant levels, with each one granting a separate skill level. Later they decided to expand the system to **30 enchant levels**, but level 85 of the skill remained the ceiling. To avoid hitting the ceiling too early, the growth of the skill was stretched across three enchants.

### Where the Mistake Was

When the system was expanded, they **forgot to fix the table for one enchant variant — cost**. Cost kept the old values: one skill level per enchant.

As a result, when enchanting on cost:

- At +1 → level 76 of the skill.
- At +2 → level 77.
- At +10 → **level 85**, the maximum possible.

Players who knew about the bug enchanted exclusively on cost and at **+10** already had maximum resistance to Cancel. Everyone else who enchanted "the classic way" — on time, on chance, or on effect — had to push the enchant all the way to **+30** for the same result, which is incomparable in cost and odds.

### A Bonus Curiosity at +11

Since only 10 values remained in the table, **at +11 the enchant moved to the next slot**, which held the value of a new skill enchanted to +1 — that is, level 76 again. And it again began to grow by one level per enchant. At **+21** — the same thing.

So the optimal abuse strategy was: enchant only up to **+10 on cost**. Any further enchant worsened the stats.

This is perhaps the best example of how **developer negligence turned, for years to come, into part of the PvP meta**.

## #4. Might and Cancel — the Check Magic 2 Bug (C4)

**Chronicle:** [C4](/en/chronicle/c4/).

On C4, a rumor circulated on official servers for a long time: "mobs cannot cast Cancel" or "Might really protects against Cancel". In fact, the second was true — not because Might was designed as protection, but because there was a typo in the check in the code of the new version of the game.

### How Cancel and Skill Checks Work

Every skill in Lineage 2 has an **Abnormal Type** — a category of effect that determines stacking and replacement with other buffs. Might's Abnormal Type is `PA_UP` (Physical Attack Up), and its **numeric value is 0**.

When a mob is about to cast Cancel, it first checks the target for effects that make the attack unnecessary. Before C4, mobs had a single check — **Check Magic** — for the presence of Silence (Abnormal Type value 38). The algorithm asked the mob "which Abnormal Type to check?", received 38, and looked for such an effect on the player. If it found one, Cancel was not cast.

### Where It Broke in C4

In C4, the developers complicated the AI of **two specific mobs**, giving them a second check — **Check Magic 2** — for the presence of the Bleed effect. And into the Cancel skill itself they wrote a reference to this second check.

Then the following happened. The Cancel skill began to be used by **all mobs**, including old ones. When casting, the algorithm asked the mob "what do you have recorded for Check Magic 2?". The two new mobs had an answer — Bleed. All other mobs **had no such entry**. The algorithm received "nothing" and substituted the **default value — 0**.

And 0 is the Abnormal Type **Physical Attack Up**. That is, Might.

As a result, old mobs checked the target for Might before every Cancel. If Might was present, Cancel was not cast. In other words, **Might literally protected against Cancel from all C4 mobs**, except the two whose check had been updated to Bleed.

On official servers this bug was fixed quickly. But a **test version of C4** leaked online, and most C4 builds for private servers were based on it. That is why the bug has lived on servers for two decades now, and a significant part of players consider Might a genuinely useful buff against raid mobs with Cancel.

## #5. Composite Armor in Prelude — 400 Million Adena in an Evening

**When:** September 24, 2003, Korean OB servers. **Update:** Prelude.

The loudest bug with economic consequences happened literally **a week before the release of Lineage 2**. It even affected NCsoft's stock.

### What Prelude Added

In this update, C-grade item sales opened in Luxor. They were bought not for adena but for **C-Crystals** — crystals that could only be obtained **by crystallizing other C-grade items**. The price of C-crystals on the black market was enormous, and crystal owners suddenly became the wealthiest players on the server.

At the same time, Prelude introduced **the profession quest system for the first time**, so crafters with a second profession were catastrophically few on servers — literally 3–4 per server.

### What the Mistake Was

Players discovered: if you buy **composite armor** in Luxor for C-crystals and immediately break it down into crystals, you get **roughly twice as many** crystals as were spent on the purchase. An infinite loop: buy, crystallize, double, buy again.

Over **a few hours**, the most persistent players farmed about **400 million adena**. The black-market rate in Prelude was ~$100 per million — that is, up to **$40,000 of virtual currency per character**. Part of the items was distributed inside clans, the rest was put on the market at outrageous prices.

### NCsoft's Reaction

On September 26, two days later, NCsoft urgently released a patch and **temporarily removed the mispriced items from Luxor**. Thousands of letters arrived at support demanding the confiscation of illegally obtained items or a full wipe.

NCsoft stated that **there was no mass abuse**: thanks to the small number of C-crafters, they "managed to conduct a thorough investigation", and exactly **12 accounts** were banned. Players who showed via screenshots that other participants had suddenly acquired items worth more than $600 over those two days received accusations of "lying and conspiring against the company" in response.

The context of this reaction was simple: **the next week the game was releasing**. Any public uncertainty about the security of the economy could crush subscription sales. NCsoft needed to close the topic at any cost — and they closed it with the bans of 12 accounts and official denials.

## Bonus: The Login Leak of May 11, 2005 — the Worst Security Incident

This case is not a bug in the game itself, so it is not part of the main top 5. But in terms of consequences it outranked everything before and after it.

**May 11, 2005**, Korean servers. Another patch, and in it — **no encryption for part of the client files**. Simply viewing one file revealed players' logins and passwords.

For those who played from a home PC, the situation was not critical. But in Korea **the overwhelming majority of players played in internet cafes** — hundreds and thousands of accounts on each cafe PC. After the patch, the credentials of **tens of thousands of players** became accessible on those cafe machines. A massive wave of account thefts followed, unlike anything Lineage 2 saw before or after.

NCsoft told the victims that it **"could do nothing"**. The players filed a class-action lawsuit, and in the end the company committed to paying compensation of about **3.5 monthly subscriptions**. Against the backdrop of real losses of characters and items, it looked like mockery, but legally the case was closed exactly this way.

## Bottom Line

The five bugs above are not curiosities but **part of the genetics of Lineage 2**. Macros inside macros shaped the culture of 24/7 farming and, indirectly, the growth of RMT. The double gates showed that geodata and world logic are not the same thing. Enchanting on cost influenced the PvP meta and clan income from selling buffs for years. Might versus Cancel still lives on servers as a "feature". And the composite armor story in Prelude showed how corporate interests can outweigh an honest investigation — a week before the game's release.

If you are interested in how the chronicles of [Lineage 2](/en/) themselves developed, where these mechanics originated, and why Interlude became the "gold standard" — there is a separate piece on [the history of the chronicles from C1 to Interlude](/en/blog/lineage-2-chronicles-history-c1-c4-interlude/). And fresh projects, where many of these bugs live to this day, are in the [L2GM new servers](/en/) catalog.
