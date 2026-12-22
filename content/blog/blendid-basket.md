---
title: What happens when someone buys a bag of tea?
description: I managed to spend an extra £1.41 on exactly the same amount of Earl Grey. Following a pack through Umbraco Commerce, Relewise and Engage helped explain why.
slug: blendid-basket
date: 2026-12-22
updated: 2026-12-22
published: true
mark: tea
tea:
  number: 4
  brand: Blendid.
  views: [cart-one, cart-two, cart-small]
  title: The contents of my basket
  options: [1 × 30 bags, 2 × 30 bags, 2 × 15 bags]
  caption: Try changing the quantity first and the pack size afterwards. These are three baskets I saved in Blendid. You won't be buying any tea.
  fallback: One box of 30 cost £8.49. Two cost £16.98. Changing both boxes to the 15-bag pack brought the subtotal to £9.90.
---
I can buy 30 bags of Nemi Earl Grey for £8.49. I can also buy 30 bags of Nemi Earl Grey for £9.90.

I'm fairly confident I could get a blog post out of the difference in price alone. Particularly if I could get somebody from Nemi to explain to me how much it costs to put tea in a box.

For the time being, I'm more interested in what you'll find in my shopping basket.

In [the first chapter](/blog/blendid-umbraco-relewise/) I spent a little time on the different ways of modelling a product and its variants in Umbraco Commerce. There's a fairly good reason for revisiting that decision once somebody decides to buy something.

Have a go at putting two boxes in my basket. Then leave the quantity alone and change the size of the box.

<!-- tea-example -->

We've been looking at the same product throughout that little exercise. We've had the same number of boxes in the basket twice and the same amount of tea in the basket twice.

At no point have we had the same order.

## Where would you put the tracking?

If you'd asked me to track somebody adding a product to their basket, there's a reasonably good chance I'd have started by looking for the button that says “Add to basket”.

I have quite a few of those by now.

There's one on the product page. I can add a tea directly from the tasting flight on the homepage. Once I've added it, a little drawer opens with suggestions for other things I might like to buy. Each of those has a button as well.

And I've just changed what I'm buying, quite substantially as it turns out, without pressing any of them.

There's a particularly nice example of this in the basket. Remove a tea and Blendid will offer to let you undo that decision. As far as the person shopping is concerned, they've undone something. As far as the webshop is concerned, somebody has just added a product to the basket.

I quite like having one place to deal with all of that.

## A fairly short piece of code

This is the bit I added to the Commerce configuration in Blendid to enable the tracking that comes with the Relewise integration.

~~~csharp
commerce.AddRelewiseTracking();
~~~

I suspect I've now spent more time deciding whether that warrants a code example than I spent writing it.

There is, of course, a little more code in [the integration itself](https://github.com/Relewise/relewise-integrations-umbraco). Umbraco Commerce already knows when an order is being saved and when it's been finalised. That gives us somewhere to pick up the changes, regardless of which of my increasingly numerous buttons was responsible for them.

There's also quite a lot you can do to an order without changing the contents of the basket. I can spend a little time trying to remember my postcode. I can get it wrong. I can correct it.

I haven't developed a stronger interest in Earl Grey in the meantime.

The integration takes a snapshot of the basket. It looks at the currency and subtotal, along with the products, variants, quantities and line totals. It can compare those with what was there before and send the updated basket to Relewise when something relevant has changed.

If you're trying this on your own solution, I'd include removing the very last product in your test. An empty basket is a fairly important piece of information to have if you're planning to remind me about something I've left in it.

## Which Earl Grey did I buy?

Here's a slightly peculiar thing about the Nemi example.

If you open the product in Umbraco, you'll find the individual packs underneath it in the content tree. When I add the box of 30 to the basket, the product reference on the Commerce order line points to that child.

When I originally exported the catalogue to Relewise, I told it that the parent was the product and the children were variants.

Both are perfectly sensible ways of referring to the thing I've just bought. They're also two different references.

The Commerce integration uses the mapping to work its way back to the product and variant we exported. In this case it can follow the child to its parent and supply both IDs to Relewise.

That's one of the first things I'd check if I had a perfectly healthy looking stream of orders coming through an integration and a catalogue full of products that nobody appeared to have bought.

Pick one line on one order. Can you find that exact pack on the product you exported?

## I haven't told you who I am yet

At this point I've searched, looked at a product and changed my mind about the size of the box a couple of times. I haven't logged in.

If you've never come across Umbraco Engage, it's an add-on to Umbraco that lets you see what people do on your website, personalise the content they see and run A/B tests. You do all of that in the Umbraco backoffice.

For the time being, there's really only one thing I'd like to show you. If I open **Engage → Profiles** in Blendid, I can already find a visitor who's been looking at Earl Grey.

That's me. Or at least it's the browser I've been doing my shopping in.

Engage gives that visitor a profile with an ID. I've taken the external visitor ID from Engage and used it as the temporary ID in Relewise. That's a bit of wiring I've added to Blendid so I can follow the same visit across the two systems.

There's a small distinction here that I think is worth making.

I can provide an email address so you can send me an order confirmation. That doesn't establish that I've signed in to the Umbraco member account with that email address.

When a member does sign in, my login handler can supply the member key alongside the temporary ID. On logout I give the browser a new visitor ID. If I'm buying somebody a present on a computer we share, I'd quite appreciate a little discretion from the webshop the next time they sit down to use it.

## How much did I spend?

If I go with the box of 30, Royal Mail adds £2.50. Paying by invoice in the DemoStore leaves me with a grand total of £10.99.

Once you've placed the order, there's a nice little check you can do if you've installed the Commerce integration for Engage. Open the visitor's profile in the Umbraco backoffice, go to Commerce and find the order. Have a look at the pack, the order number and the amount alongside your confirmation.

[![Umbraco Engage order line for one 30-bag pack of Nemi Earl Grey, SKU NM002-30.](/blendid/backoffice/order.png)](/blendid/backoffice/order.png)
*There’s the box of 30. Even before I get to delivery I’ve got two perfectly good answers to what it cost. £7.02 excluding VAT and £8.49 including it.*

There are two numbers I'd keep handy if you're following along. The £8.49 you saw in my basket and the £10.99 on the invoice.

The Relewise Commerce tracking code uses the merchandise subtotal excluding tax for the order amount. My checkout total includes delivery. Later in the series I'll use the final amount including tax and delivery to give a goal in Engage a value. I'd expect to be asked a few questions if I put the two figures next to each other in a report and called them both revenue.

One last thing to try after a test purchase. Refresh the confirmation page.

Do it again for good measure. How many boxes of tea have you bought?

That's a fairly good reason to be interested in the point at which Commerce finalises the order. I can visit a page thanking me for my purchase as often as I like.

It did occur to me, having gone to all this trouble to keep track of which pack someone picked, that I'd given the person responsible for the homepage a fairly tedious job if they had to pick every single one of them by hand.

So I gave them a choice of flavours instead.
