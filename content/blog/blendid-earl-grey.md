---
title: What should a search for Earl Grey actually return?
description: I gave a tea shop a perfectly good reason to return zero results. Here's what I'd like it to do next.
slug: blendid-earl-grey
date: 2026-12-21
updated: 2026-12-21
published: true
mark: tea
tea:
  number: 2
  brand: Blendid.
  views: [earl-grey, filtered]
  title: Earl Grey
  options: [All prices, £50 and over]
  caption: Switch the price filter. I've kept the first two teas from each result in my copy of Blendid.
  fallback: My search returned 32 products. With the £50 minimum I got zero matches and a separate shelf of related teas outside the filter.
---
Here's a fairly reliable way of finding absolutely nothing in my tea shop.

Search for tea. Tell me you're looking to spend £50 or more. Now change your search to Earl Grey.

I've taken Blendid from 50 products to 1,000. I have Earl Grey. I have quite a few products that cost less than £50. I've even gone to the trouble of making sure you can find some of them by typing the first seven characters of Earl Grey.

And here we are, looking at an empty list of products.

## I did ask for that

I've been working on [Blendid](https://blendid.relewise.hjaltedaniel.io/), the Umbraco Commerce DemoStore, where I've replaced the search provider with Relewise. I wanted to take you through some of the decisions that went into the search experience, starting with the one where the search engine does exactly what I've asked of it.

The price filter is still there.

Here's what that looked like when I tried it. Pay attention to the first two teas as you change the filter.

<!-- tea-example -->

Did you notice that Nemi and Canton Tea are still there? I've gone from 32 products to zero and I'm looking at the same two Earl Greys. The heading above them is doing quite a bit of work.

I could clear the filters every time you change the text in the search field. That would solve my Earl Grey problem quite nicely.

It would also make looking for a present within a particular budget quite tedious. I'd have to keep telling the shop how much money I have every time I think of something else to search for.

Or imagine you've spent a little time narrowing the selection down to loose leaf tea. You try Assam, Darjeeling and Earl Grey in quick succession. How many times would you like to tell me you don't want tea bags?

I'd like the shop to remember. Right up until the point where it becomes inconvenient, at which point I'd quite like it to have forgotten.

Good luck writing the acceptance criteria for that one.

## What I can tell you with some certainty

I know what you typed. I know which filters are active. And I know how many products match the combination.

So I keep the search term, the filters and the result count visible. If I have relevant teas to show you outside that selection, I put them under a separate heading, **Related teas outside your filters**. You can have a look at one of them or remove the filters and go back to browsing the full selection.

There's a small implementation detail here that makes quite a big difference to the explanation I can give you.

I'm asking Relewise for product recommendations based on the search term. I've disabled automatic filling of that particular placement. If I have two useful suggestions and room for four, two is fine.

There are plenty of places in a webshop where I'd be happy to fill the remaining space with something popular. Under a heading where I've just told you how the products relate to your search, I'd like to be able to stand by that explanation.

It's also worth pointing out that this is a recommendation request. If I want to tell you **exactly how many** products removing a filter would bring back, I need to do the corresponding search.

## Seven characters in

Let's go back to the search field.

Open the search on Blendid and type `earl gr`. If Relewise has a prediction for the search term, you can complete it and preview the products. You can also use the arrow keys to move through the suggestions.

When I look at a recording of someone doing that, it looks like one interaction. In the implementation I'm asking two quite different questions.

1. What might this person be in the process of typing?
2. Which products would I show them if they chose one of those suggestions?

Relewise Search Term Prediction helps with the first question. Product search answers the second. If I don't get a prediction back, I can still look for names in the published catalogue. You'll see those under “From the catalogue”.

One of my favourite little tests in the project deliberately makes the shop slow.

It holds back a preview while you move through the suggestions with the keyboard. By the time the response arrives, you've moved on. If I let that response update the preview, you can be looking at one search term, pressing Enter on a product belonging to another.

You can spend quite a bit of time working on the relevance of the results for a particular search. It helps if you're showing the results of the right search.

## The price on the box

There's another version of this problem once we've found the product.

A tea might come in bags and as loose leaf tea. The cheapest variant gives me a useful “from” price when you're browsing the entire catalogue. Once you've chosen loose leaf, the cheapest box of tea bags becomes a fairly unhelpful way of telling you what the tea costs.

For products with packs underneath them in Umbraco, I look for the packs that match the selected format. I ask Commerce to calculate their prices and use the cheapest matching option for the listing. The link needs to take you to that pack as well.

The slightly embarrassing bit of this implementation is how I know whether a tea is loose leaf.

I read the name.

“30 tea bags” gives me a fairly good clue. So does “100g”. There's a little bit of code in `PackFormat` in the [demo project](https://github.com/hjaltedaniel/Umbraco.Commerce.DemoStore/tree/Blendid-Revitalization) that recognises a handful of ways of writing those things. Products I can't classify can still appear in the unfiltered listing.

If you're responsible for a product catalogue and have just thought of six ways of breaking that, I suspect you're right. A box of tea bags can have a weight as well.

Given the opportunity, I'd much rather have the format as a property on the variant. Particularly if somebody is going to translate the names.

## What if I actually can't find the tea?

Try `earlgray` with the filters cleared.

If I don't get useful recommendations for the original term, Blendid has a fairly narrow second attempt at helping. For a single word of at least six characters, it looks for a unique multiword name in the catalogue that matches once I've removed the spaces and allowed for a single letter being different.

In this case I can get from `earlgray` to `Earl Grey`. I can then ask Relewise for recommendations using that term and tell you which term I used.

That little spelling exercise lives in Blendid. I'd be wary of generalising it to a catalogue full of very similar part numbers, where a single character might be the most important thing you typed.

Try `moonmist` as well. If I've run out of useful things to say about your search, I may still have some personal recommendations for you. “You might like” is about as far as I'm willing to go with that claim.

## One more search

If you're testing search on your own webshop, try taking someone else's successful search and arriving at it halfway through a shopping trip. Set a filter, change your mind, go back a page, pick a different size. See which of those decisions the shop remembers.

I'd be particularly interested in the first point where you have to explain to someone why they're seeing what they're seeing. There's a good chance the shop could have done that for you.

And if you've still got Blendid open, clear the filters and search for `crumpets`.

I don't sell those either.
