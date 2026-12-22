---
title: Can Relewise teach Umbraco Engage something in return?
description: I set up an abandoned basket trigger, sent absolutely nobody an email and managed to recommend £76.95 worth of Matcha sets to myself.
slug: blendid-triggers
date: 2026-12-22
updated: 2026-12-22
published: true
mark: tea
tea:
  number: 7
  brand: Blendid.
  views: [resume-basket, resume-matcha, compare-teas]
  title: My second visit to Blendid
  options: [Homepage, Search, Product page]
  caption: I saved these bits of Blendid when I came back. Try opening the comparison on the product page. The links go to the shop, where you'll have to supply your own basket.
  fallback: The homepage remembered my £4.95 box of Earl Grey. Search offered two Matcha sets and the product page let me compare Earl Grey with English Breakfast.
---
I went to quite a bit of trouble to get an abandoned basket trigger working on my webshop.

Having finally got it to fire, I sent absolutely nobody an email.

I appreciate that this might seem like a slightly odd way of demonstrating the Marketing Automation Triggers we have at Relewise. Particularly to some of my colleagues.

Bear with me.

## Where did I get to?

I went to [Blendid](https://blendid.relewise.hjaltedaniel.io/), had a look at the black teas, found my usual box of Nemi Earl Grey and added it to my basket. I then searched for “matcha” and left without clicking on any of the results.

If you've been following along, you'll know that I have a fairly good idea of how much a box of Nemi Earl Grey costs by now.

I'd quite like to be able to go straight to my basket when I come back. I'd also quite like to pick up where I left off with the Matcha, should I decide to open search again.

I could probably have sorted the latter out with a couple of lines of JavaScript and a little bit of local storage.

What I wanted to find out was whether I could go into Umbraco Engage, create a segment of visitors who'd abandoned a search for a particular tea and personalise a bit of the webshop for them.

In [the previous chapter](/blog/blendid-shopper-intent/) I had Engage telling Relewise a little bit about me. For this to work, I'd need Relewise to return the favour.

Here's what I came back to a few minutes later.

<!-- tea-example -->

I particularly like the fact that I went looking for Matcha and managed to find £76.95 worth of Matcha sets in the two recommendations.

We'll get back to that.

## What happens when a trigger fires?

One of the things you can do with a trigger in Relewise is have it call a webhook. What you do with the information from there is entirely up to you.

I've added an endpoint to [Blendid](https://github.com/hjaltedaniel/Umbraco.Commerce.DemoStore/blob/Blendid-Revitalization/docs/relewise-triggers.md) at `/api/relewise/triggers` and pointed four different triggers at it.

Two of them tell me that somebody's taken an interest in a product or a product category. The other two tell me about abandoned baskets and searches.

I've been fairly generous with what constitutes an interest in tea. A single visit to the Black Tea category will do. I've also given myself a minute to decide whether I'd like to buy anything before I consider my basket abandoned.

I would strongly recommend allowing your customers a little longer. I had to sit and wait for this thing to fire every time I wanted to try something out.

The slightly more interesting bit is figuring out who “somebody” is.

I haven't logged in to Blendid. I haven't given the shop my email address either. I have, however, been given a visitor ID by Engage and I've used that when identifying the temporary user in Relewise.

That gives me something to look up when the webhook arrives. Once I've checked the secret and that the delivery belongs to the right dataset, I can find the existing Engage visitor and save the bits I'm interested in against them. If I can't work out who the visitor is, I leave it at that.

This is code I've added to the DemoStore. Installing `Relewise.Integrations.Umbraco.Commerce` won't suddenly give you four new ways of segmenting people in Engage.

## Can I have a look at my own profile?

I spent quite a bit of time in **Profiles** in Engage whilst building this. Find the visitor, open **External data** and you can see which tea they looked at, what they left in their basket and what they searched for.

[![External data in Engage showing Black Tea interest, product views, an abandoned Earl Grey basket and a Matcha search with 52 results.](/blendid/backoffice/signals.png)](/blendid/backoffice/signals.png)
*From another trip around Blendid. I got 52 results for “matcha” and didn’t click a single one. That’s quite a different problem from getting no results.*

This is also a fairly good place to start looking when you've refreshed the homepage for the umpteenth time and absolutely nothing's happened.

Did I receive anything from Relewise? Do I qualify for the segment? Have I actually personalised anything for people in that segment?

I'd managed to give myself three different places to get this wrong.

Remember the rule for joining Tea gift shoppers in [the previous chapter](/blog/blendid-shopper-intent/)? Engage checked whether Gift Shopper was active on my profile. Here I'd like to ask a slightly different question. Has Relewise told me in the last seven days that this visitor left something in their basket?

I've added segment parameters that let me pick a category or a product, enter a search term and decide how often and how recently something should have happened. In Blendid I'm interested in Black Tea for 30 days. I've given myself a week to get back to my basket.

In **Applied Personalization** I can then give that segment a different version of the Block List. Remember the blocks from [chapter five](/blog/blendid-tasting-flight/)? I can put a little reminder above the tasting flight, change the wording on it and decide how I'd like to recommend something to go with the tea.

[![Three active personalisations in Engage. Compare teas uses product interest, Return to basket uses abandoned carts and Resume search uses abandoned searches.](/blendid/backoffice/audiences.png)](/blendid/backoffice/audiences.png)
*Three things I can switch off individually in Engage. I’ve found that quite handy whilst trying to work out which of them I’ve broken.*

Which brings us back to the basket.

## I’ve drunk the tea by now

If I leave a box of Earl Grey in my basket on Monday and buy it on Tuesday, did I abandon a basket within the last seven days?

Yes.

Would I like to be reminded on Wednesday that I still have a box of Earl Grey in my basket?

I think I'd be more inclined to check my bank account to see whether I'd paid for it twice.

So the first thing the component does is ask Umbraco Commerce for my current order. It matches the products from the trigger against the lines that are still in there. If there's nothing left to show, the component renders absolutely nothing.

It's also why you can see the pack size and the current subtotal in the example. I have a perfectly good shopping basket to get those from.

## How many times have I searched for Matcha?

Once.

I'd quite like the answer to remain once, regardless of how many times I open and close the search overlay to admire my own handiwork.

Running another product search on my behalf every time I open it would make for some fairly interesting search statistics.

Instead, I look for a product in Umbraco called Matcha. I'm quite particular about this bit. People will type all sorts of things into a search field and I'd rather avoid repeating whatever they happened to type in a rather large font on the webshop.

Once I've got an exact product name, I can find the products with Matcha in their names and use their IDs as a filter on a recommendation request to Relewise.

[![Umbraco’s Resume search block with the heading Still looking for, link text See all and Relewise strategy Personal picks.](/blendid/backoffice/resume.png)](/blendid/backoffice/resume.png)
*I’ve stopped typing halfway through the heading quite deliberately. Blendid supplies the “Matcha” and the question mark.*

Which also explains the two sets. If I get an exact match back from Relewise, I move it to the front. That's of very little use if the tea itself isn't amongst the products I get back.

I'd be tempted to give the tea a spot of its own and use the recommendations for things to go with it. I suspect somebody who already owns a whisk would appreciate that.

Of course, I've now spent two chapters trying to work out what somebody might be interested in based on what they've been doing on a webshop.

There's a product in the Umbraco suite that would've allowed me to ask them.

I should probably give Umbraco Forms a go.
