---
title: Letting an editor build a personalized tasting flight
description: I wanted the person editing the homepage in Umbraco to be able to put something spicy first without having to pick a tea for everybody who visits it.
slug: blendid-tasting-flight
date: 2026-12-22
updated: 2026-12-22
published: true
mark: tea
tea:
  number: 5
  brand: Blendid.
  views: [flight]
  title: Edit the tasting flight
  edit:
    move: Move this flavour to the top
    reset: Restore original order
    first: First cup
  caption: Choose a flavour, then move it to the top. I've added the two editing controls to the saved storefront so you can rearrange the flight here. In Umbraco I'd move a block.
  fallback: The original order was Floral, Fruity & Citrus, Malty & Toasty, then Spicy & Sweet. Moving Spicy & Sweet to the top puts the Cardamom Chai first in this example.
---
Could we put the Cardamom Chai first on the homepage?

Yes. Give me a minute.

Could we put something spicy first on the homepage and let the individual visitor's taste in tea have a say in which tea that should be?

I find the second request quite a bit more interesting. Particularly if the person asking me would quite like to be able to change their mind again tomorrow without having to get hold of me.

I've been spending a little time on the editing experience in [Blendid](https://blendid.relewise.hjaltedaniel.io/), my increasingly elaborate version of the Umbraco Commerce DemoStore.

If you've read [the first chapter](/blog/blendid-umbraco-relewise/), you've already had the opportunity to play around with the tasting flight on the homepage. I'd like to give you a slightly different job this time around.

## You're in charge of the homepage

It's a fairly miserable Tuesday in December and you've decided the first thing people should see when they visit the shop is a nice warm cup of something spicy.

Choose Spicy & Sweet below and move it to the top. Then have a look at the other three cups.

<!-- tea-example -->

There are a couple of things I quite like about what just happened.

The photograph went with the flavour. The tea went with it as well. And you didn't have to remember which of the four photographs of a cup of tea I'd called `spicy.webp`.

The tea I've kept in this example is the one I got back when I captured the homepage. Reordering it here doesn't make a new request to Relewise. I'll get back to why that distinction matters in a minute.

## What does that look like in Umbraco?

I started with a Block List on the homepage.

One of the elements I can add to it is a Tasting Flight. Inside that element there's another Block List with the individual tasting notes. Each entry gives me a choice of flavours. I can move them around, remove one or add another.

[![Edit Tasting Flight in Umbraco with Floral, Fruity & Citrus, Malty & Toasty and Spicy & Sweet in display order.](/blendid/backoffice/edit-flight.png)](/blendid/backoffice/edit-flight.png)
*If you put Spicy & Sweet first earlier, this is where I’d drag the fourth block to the top. You’ll notice there isn’t a single tea to pick.*

That probably sounds quite familiar if you've built a website with Umbraco.

I have seven flavours to choose from in Blendid and I've decided a flight should contain between two and five different ones. There's a small handler for `ContentSavingNotification` that checks that decision when I save the homepage.

I could quite easily have given the editor a product picker instead. In fact, if I'd promised Nemi that their Cardamom Chai would be the first product on the homepage throughout December, I'd be a little uncomfortable explaining to them that I'd given it a very good chance of appearing.

For that particular agreement, give me the product picker.

What I'm trying to build here is a way of inviting someone to explore the teas in the shop by flavour. I'd quite like to be able to buy a few more spicy teas without having to revisit the homepage every time I do.

## How do I get a tea in each cup?

The first thing I needed was a way of describing the tea.

The products in my catalogue have a property called `tastingNotes`. I map that property to product data in Relewise. The values the editor can choose from on the homepage have to agree with the values on the products.

I mention that because “Fruity & Citrus” and “Fruity and Citrus” make for a fairly unrewarding afternoon of debugging.

For each flavour the editor has chosen, I build a personal product recommendation request. Here's the interesting bit from `GetFlightAsync` in the [demo project](https://github.com/hjaltedaniel/Umbraco.Commerce.DemoStore/tree/Blendid-Revitalization).

~~~csharp
new PersonalProductRecommendationRequest(
    language, currency, $"Tasting Flight - {note}", user)
{
    Settings = new() { NumberOfRecommendations = 5 },
    Filters = new FilterCollection(
        new ProductDataFilter("tastingNotes",
            new ContainsCondition(note)))
}
~~~

I put the requests in a collection and send them to Relewise together. Four cups on the homepage give me four ranked lists to work with in one trip to the API.

You may have noticed I'm asking for five products for a space that holds precisely one.

## Earl Grey is being difficult again

The Earl Grey in the first cup has bergamot and cornflower in it. I can make a fairly good argument for putting it under Floral. Given a little time, I suspect I could also make a reasonably convincing argument for Fruity & Citrus.

I'd prefer to avoid serving you four cups of the same tea.

I work through the responses in the order the editor chose. I look up the products in Umbraco, check I can actually present them and take the first eligible tea I haven't already used. I need a photograph, something useful to say about it and a pack I can show you a price for. Commerce calculates that price.

If two flavours have the same tea at the top of their lists, the order you chose in the editor can actually influence which products end up on the page. The first cup gets first pick.

That's where the little exercise above and the running webshop part company. Here you moved a finished selection around. On the next request to the shop, I get to make that selection all over again.

## What happens when I can't fill a cup?

I've given each flavour a fallback tea in the code. If I can't use that one either, I look for another eligible tea in the published catalogue. If I still can't find one, I leave the cup out.

I'd probably move the fallback choice into Umbraco if I were handing this over to somebody else. I've managed to give the editor control over the entire flight and then made myself responsible for knowing whether one particular tea is still available.

I also have a couple of exceptions in the code for individual SKUs. They're a fairly good indication of where I'd start a conversation with the person looking after the product information.

## Would you like the same thing on the search page?

I thought I would. It turns out the bit I wanted to reuse was considerably smaller.

On the search page an editor can offer a returning shopper another look at something they searched for. On a product page they can offer a comparison. The person editing the comparison can choose between similar products and products other people also viewed.

Those are quite different editorial decisions. I don't think I'd enjoy having to make all of them in one very large dropdown called “Recommendation type”.

So I've given them separate elements. They share the code that talks to Relewise and a fairly familiar way of working in Umbraco.

There's one more decision I'd like to give the editor.

If I've just arrived on the website for the first time, asking me whether I'm *still* looking for Matcha would be a fairly peculiar way of welcoming me.

How do we decide who gets to see that question?
