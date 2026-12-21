---
title: I got a little carried away with a tea shop
description: What it took to replace search in the Umbraco Commerce DemoStore, and why I spent so much time thinking about a box of Earl Grey.
slug: blendid-umbraco-relewise
date: 2026-12-21
updated: 2026-12-21
published: true
mark: tea
tea:
  number: 1
  brand: Blendid.
  views: [flight]
  title: Shop by taste
  caption: Pick a flavour. These are the four teas Blendid recommended when I saved this part of the homepage.
  fallback: The Floral cup offered Nemi Earl Grey, 15 tea bags for £4.95. Fruity & Citrus offered another Earl Grey, this time from Canton Tea.
---
I swapped the search provider in Umbraco's Commerce DemoStore in about 140 lines of code.

I shared that on LinkedIn, along with a short recording of me shopping for tea. I've since spent considerably more time on the tea shop.

I should probably qualify the 140 lines before anyone starts estimating an ecommerce project based on one of my LinkedIn posts.

Most of what I'd written at that point described how to get products, variants, categories, brands and content out of Umbraco and into Relewise. Whether that counts as code or configuration is a discussion I'm quite happy to have over a cup of coffee.

I work at Relewise and used to work at Umbraco HQ. When I wanted to take our new integration for Umbraco Commerce for a spin, I had a fairly good idea of which webshop I'd use.

So I've decided to give myself a fairly good excuse to keep working on it. I'm writing an 11-chapter series called *Brewing a better experience*. I'll start with the search and work my way through the shop, all the way to figuring out whether the things I've added actually help anyone buy tea.

Here's a little bit of the shop as it looks today. I've borrowed the HTML from the homepage so you can have a play with it here. The teas are from that visit. You'll need to go to [Blendid](https://blendid.relewise.hjaltedaniel.io/) if you'd like to put one in your basket.

<!-- tea-example -->

## Why tea?

I should probably give a little shout-out to some of the people who've been building webshops with Umbraco for considerably longer than I've been playing around with this one.

If you've been around the Umbraco community for a while, you might remember Tea Commerce. It was built by the good people at Tea Solutions in Denmark, who later [became part of twoday](https://dk.linkedin.com/posts/andersburla_i-dag-er-jeg-ekstra-glad-sp%C3%A6ndt-og-stolt-activity-6994205478725558272-qlfh).

In 2019, Matt and Lucy Brailsford's company, Outfield Digital, [acquired the rights to Tea Commerce](https://skrift.io/issues/building-a-webshop-in-vendr/). Matt took what they'd learnt from Tea Commerce and built [Vendr](https://vendr.net/) for Umbraco 8. When Umbraco acquired Outfield Digital, Vendr became [Umbraco Commerce](https://umbraco.com/blog/umbraco-commerce-release).

I don't know who got to choose what the demo store should sell. I do quite like the fact that, all these years later, I'm still putting tea in an Umbraco shopping basket.

## A perfectly good place to buy tea

[Blendid](https://github.com/umbraco/Umbraco.Commerce.DemoStore) is the tea shop you get when you download the Umbraco Commerce DemoStore. It already has products, a basket, a checkout and a working search.

That last bit was quite important to me.

If I build a webshop from scratch to demonstrate a search engine, I get to make an awful lot of convenient decisions on behalf of the person who built the webshop. I can give every product precisely the properties I need. I can decide how a brand relates to a product. I can even make sure everyone agrees on what a variant is.

When you're adding search to an existing solution, somebody has already made those decisions. Usually for perfectly good reasons that had very little to do with your choice of search engine.

I wanted to see how much of Blendid I'd have to change to get a useful result back.

## How many products am I looking at?

Take a box of Nemi Earl Grey.

If I'm looking through a category of black teas, I'd quite like to see which Earl Greys I can choose between. Seeing the same tea several times because I can buy it in several different sizes makes that a little harder.

If I've specifically asked for loose leaf tea, on the other hand, I'd be a bit annoyed if you showed me a box of tea bags. Even if I can buy the loose leaf tea once I've clicked my way through to the product.

Somewhere between those two fairly reasonable requests we need to agree on what a product is, what a variant is and which bits of information belong to each.

Blendid happens to give us two ways of having that conversation.

In one implementation I can expand a product in the Umbraco content tree and find the individual packs underneath it. In the other, an editor manages the variants on the product itself using the Variants Editor in Umbraco Commerce.

I'd quite like to keep both ways of working. I also don't particularly want to maintain two implementations of search.

## The bit I was curious about

The package I wanted to try was [Relewise.Integrations.Umbraco.Commerce](https://github.com/Relewise/relewise-integrations-umbraco). I'm using version 19.1.0 alongside the Core and Search packages in a solution running Umbraco CMS and Commerce 19.

Here's part of the mapping for a product with child pages, taken from my version of the demo. I've left out a few properties.

~~~csharp
options.MapProduct(ProductPage.ModelTypeAlias, product =>
{
    product.MapCommerceFields(useLowestVariantPrice: true);
    product.UseMapper<CollectionBrandMapper>();
    product.AdditionalCategoriesFrom("categories");
    product.MapData("tastingNotes");
    product.VariantsFromChildren(ProductVariant.ModelTypeAlias,
        variant => variant.MapData("shortDescription"));
});
~~~

For the other document type I can use `VariantsFromProperty("variants", …)` and describe the information I want to bring across from each entry in the editor. In Blendid that includes an image specific to the variant.

There are a couple of decisions hiding in those few lines that I think are worth pulling out.

I've asked the integration to use the lowest variant price for the product. That gives me a useful starting price when I'm showing a list of teas. It also gives me a responsibility further down the line. If you choose a more expensive pack, I need to show you what that particular pack costs.

I've also added my own little `CollectionBrandMapper`.

In Blendid, I can get from a product to the collection it belongs to. That's where I can find Nemi. So I map the collection page as a brand and use the key of that same page when I associate the product with the brand in Relewise.

I'd find it quite odd if a general purpose integration for Umbraco knew that a collection in my particular webshop was a brand. I'm very happy it knows how to get at the variants in the Commerce Variants Editor.

That's roughly where I'd like the division of labour to be.

## Getting the tea back out again

Having described the catalogue, I can go into the Relewise dashboard in the Umbraco backoffice and run a full export.

My first check here is fairly unambitious. Can I find a product I know, with the brand, categories, prices and variants I expect? If I can't find Nemi on the product at this point, I can spend a very long afternoon fiddling with a brand filter in the frontend.

The Search integration lets me register a provider and describe which fields I want to work with in the listing. In my case those include the product ID, brand, category paths, tasting notes, display name and price.

I can then ask Relewise for the products that match a search and use the IDs to find the corresponding published content in Umbraco. I still have the product pages, URLs and Commerce functionality that Blendid already had.

That last round trip is an easy one to overlook. A search result containing ten perfectly good IDs is of limited use if the application serving the page can't resolve any of them. It's also one of the reasons I use the Umbraco content keys consistently across the mapping.

## Would I do this for every Umbraco site?

No.

If I had a small catalogue, people could find what they were looking for and the team maintaining the site was happy with the search experience, I'd need a better reason to introduce another service than the number of lines it took me to do it.

What interested me was how often I could make use of the work I'd just done.

I already knew which products belonged to Nemi. Could I use that to build the brand page? If I knew which tea someone had just added to their basket, could I help them find something that went well with it? And if someone had taken the time to write a recipe using that tea, could I help people find that as well?

This is roughly where I got a little carried away.

I've expanded Blendid from the original 50 products to 1,000 products and added 500 pieces of content. There's a tasting flight, a Tea Journal and a fairly elaborate way of comparing packs of tea.

With 50 products, I could probably have sat down with a cup of coffee and picked out the teas I'd like to feature alongside a recipe. Having given myself 500 pieces of content to work with, I'm considerably more interested in how much of that work I can get the shop to do for me.

Please don't go looking for all of that in the 140 lines.

You can [have a look around Blendid](https://blendid.relewise.hjaltedaniel.io/) or [follow the work on GitHub](https://github.com/hjaltedaniel/Umbraco.Commerce.DemoStore/tree/Blendid-Revitalization). If you're interested in the integration, I'd start in `Program.cs` in the web project. If you'd like to run it with Relewise and need a demo dataset, feel free to [get in touch](/about/).

If you're just curious about the experience, try searching for Earl Grey. Then tell the shop you'd like loose leaf tea.

Have a look at the pack it shows you.
