---
title: What do crumpets have to do with selling tea?
description: How a link an editor put in an Umbraco article gave me a useful answer to a search for something my webshop doesn't sell.
slug: blendid-crumpets
date: 2026-12-21
updated: 2026-12-21
published: true
mark: tea
tea:
  number: 3
  brand: Blendid.
  views: [earl-grey, latte, crumpets]
  title: Search the shop
  options: [Earl Grey, Lavender honey latte, Crumpets]
  caption: Try the three searches. These are the results I saved from Blendid, with the product lists shortened to two teas each.
  fallback: Earl Grey gave me 32 products. Lavender honey latte put a recipe ahead of five products. Crumpets gave me the story “Salted crumpets with Assam”, zero products and a link to buy Assam.
---
I have a search on my webshop that returns zero products and takes you directly to a product you can buy.

Search for [crumpets on Blendid](https://blendid.relewise.hjaltedaniel.io/search/?q=crumpets).

Blendid sells tea. Somewhere in the Tea Journal there's a piece of content that mentions crumpets. And somebody has gone to the trouble of putting a link to Assam in it.

I think that link is probably the most interesting part of the implementation.

## Where would you put the recipe?

I've been playing around with the Umbraco Commerce DemoStore and our integration with Relewise. Having spent quite a bit of time on products and variants, I wanted to give some attention to the bit of the solution that made me want to work at Umbraco in the first place. The content.

I've added 500 pieces of content to Blendid. One of the things I wanted to find out was how much work I'd just given the person responsible for maintaining the product pages. In this case, me.

Take an Earl Grey and lavender honey latte.

If I land on a recipe for one, it's fairly straightforward to help me find the tea I need. An editor can link to it in the ingredients or feature the product underneath the recipe. There's a good chance the person writing the recipe knows considerably more about which tea to use than I do.

Coming at it from the other direction is a little more interesting.

I'm looking at a pack of Earl Grey. There's a recipe somewhere on the website for a drink I didn't know I could make with it. Who's responsible for making sure I discover that recipe?

And what happens when I skip both pages and type “lavender honey latte” into the search field at the top of the webshop?

## I have one search field

I've seen quite a few websites where I can search the shop, search the support site and search the inspiration section. Occasionally, having established which part of the organisation owns the answer to my question, I can also find it.

I have some sympathy for the people who've built those sites. Products have prices, variants, stock and categories. A recipe might have ingredients, a preparation time and a very nice picture of a drink. If you ask me to put them in the same list and sort by price, I have a few follow-up questions.

On Blendid I've kept the products and articles in separate groups. You can search both from the same field. That leaves me with a much smaller decision to make.

Which group do I put first?

<!-- tea-example -->

My favourite detail in the last one is the wording of the link. “Shop Assam from the journal” tells me why there's tea on a page that's just told me it couldn't find any products.

There's a temptation, particularly given where I work, to give you a fairly elaborate explanation of how we understand the intent behind those three searches.

Here's the decision in the Razor view for the results page.

~~~csharp
var storiesFirst = Model.Total == 0 ||
    TeaJournal.ReadingIntent(query.Term);
~~~

`Model.Total` is the number of matching products. `ReadingIntent` looks for words and phrases like “recipe”, “latte”, “how to” and “versus”.

That's it.

I use the same idea in the search preview. If I have a relevant story and no products, there's very little point in making you scroll past an empty product listing to get to it.

The distinction I find useful here is that I can ask Relewise to find and rank articles for a particular search. I can also ask it to find and rank products. I still have an opinion about how I'd like to present the two sets of results.

If Blendid starts selling ready-made lattes tomorrow, I'll probably need to revisit my opinion about the word “latte”.

## Back to the crumpets

If you've worked with Umbraco, you've probably added an internal link in the rich text editor a few times.

When you choose a page to link to, Umbraco knows which piece of content you've chosen. By the time the link gets to your browser, it looks like an ordinary link to a URL.

For what I wanted to do, the interesting bit was available a little earlier.

In this particular implementation I can read the stored value of the article's body text before Umbraco turns those internal references into URLs. I look for references to Umbraco documents and keep the distinct keys.

I can then ask Umbraco which of those documents are published products.

That gives me a fairly practical answer to a question I hadn't originally set out to answer. If somebody finds a useful article through search, can I offer them a shortcut to a tea mentioned in the article?

In the case of the crumpets, yes. It's Assam.

There's no synonym in my implementation telling the search engine that “crumpets” means “Assam”. I'd be quite concerned about the quality of my breakfast if it did.

The product count stays at zero. The article gives you the context for the suggestion. And if you're already quite happy with the idea of Assam, you can go straight to the tea.

## How much meaning can I attach to a link?

There's a fairly obvious flaw in my little exercise.

I could write an article about why I wouldn't use a particular tea in a recipe and helpfully link to that tea so you know which one I'm talking about.

I've now given my webshop a very good reason to suggest precisely the tea I've just advised you to avoid.

For the demo, I use the first linked product I can resolve across the matching stories when there are no product results and no active filters. It's a useful way of exploring the idea with content I already have. It's also a fairly good illustration of the difference between mentioning a product and recommending it.

If I were building this with an editorial team, I'd want to sit down with them and look at a few actual articles. Do they already have a product picker for the ingredients? Do they distinguish between teas they've compared and the one they'd recommend? Is there a good reason to give them a separate field for that decision?

I'd much rather spend an hour looking at how they write than give them another mandatory property on every article in Umbraco.

## What else could I do with that connection?

On the article itself, I can keep the teas the editor has chosen and ask Relewise which other products people have viewed after reading that piece. I can exclude the products I've already featured from that request.

On the product page I can ask the question the other way around. Which articles have people gone on to read after looking at this tea?

Both are useful questions once there's some activity to learn from. A recipe published five minutes ago has a fairly significant disadvantage here. It can already have an excellent link to Earl Grey and a grand total of zero readers.

That makes the link useful on day one.

There's also a little “More like this” interaction in the Tea Journal. That one works locally with the stories already in the feed, looking at shared links and topic. You can explore a story, go off to look at a tea and use Back to pick up where you left off.

If you're curious about the implementation, have a look at `TeaJournal.cs` and the product listing view in the [Blendid project](https://github.com/hjaltedaniel/Umbraco.Commerce.DemoStore/tree/Blendid-Revitalization).

## A small exercise for your own website

A little while ago I wrote about [the useful article buried somewhere in your content library](/blog/rule-based-and-discovery-based-personalization/). I've been thinking about how I'd go looking for those articles on a webshop.

I'd start with a handful of searches that returned no products and give them to the people who write the content.

Do we have anything on the website that would help this person?

If the answer is yes, try the same search on the site and see how much work it takes to get from the search field to that piece of content. Then have a look at where the article can take you.

I'd be very interested to hear what you find.

Particularly if you've been sitting on a perfectly good answer for years and somebody has already put the link in for you.
