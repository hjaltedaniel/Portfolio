---
title: What if the webshop already knows why I’m here?
description: Two people search for Earl Grey. One of them has spent the last ten minutes reading gift guides. How do I get that information from Umbraco Engage into Relewise?
slug: blendid-shopper-intent
date: 2026-12-22
updated: 2026-12-22
published: true
mark: tea
tea:
  number: 6
  brand: Blendid.
  views: [profile-search]
  title: The same search for two different visitors
  profile:
    options: [Everyday Drinker, Gift Shopper, No active persona]
    segments: [Everyday tea regulars, Tea gift shoppers, None]
    label: Engage segment
    rule: Give the caddy a boost for gift shoppers
    active: Gift rule applied. The Twinings caddy moves up.
    inactive: Original order. Nemi comes first.
  caption: Two real results from the same Blendid search. I’ve made a small simulation of a merchandising rule here so you can switch it on and off without changing the shop.
  fallback: The example starts with Nemi Earl Grey ahead of the Twinings caddy. Only a visitor in Tea gift shoppers with the illustrative rule enabled sees the caddy first.
---
If you're buying me Earl Grey, I'd quite like the one in the tin.

If I'm buying it myself, I'm perfectly happy with the cardboard box.

I appreciate that I've now made it slightly more expensive for you to buy me tea. I've also given the person responsible for search on the webshop a fairly interesting problem.

We've both typed exactly the same thing.

## What happened before I opened the search field?

Imagine you've arrived on Blendid through a guide to buying tea for somebody else. You've had a look at a couple of gift sets and read a suggestion for what to buy someone who likes citrus.

I've gone straight to Black Tea, looked at the price of a pack of 30 tea bags and had a little think about whether I really need 60 of them.

At this point both of us open the search field and type “Earl Grey”.

If I was standing behind the counter in a tea shop and had spent the last ten minutes helping you find a present, I'd feel a little silly asking you whether it was a gift.

I've worked with quite a few websites that would be more than happy to ask you again.

## Where does Umbraco Engage come into this?

If you're joining me six chapters into a series about a tea shop, I should probably introduce you to Umbraco Engage.

It's an add-on to Umbraco that lets me follow a visit to the webshop from inside the backoffice. I can open a visitor's **profile** and see which pages they've looked at. I can also use what I've learnt about the visit to change a bit of content on the site and test whether doing so was a particularly good idea.

Let's say you've had a look at the gift card whilst trying to work out what to buy me.

If I open the Gift Card page in Umbraco, I've given it eight points towards a **persona** called Gift Shopper. I've also given it ten points towards a **journey stage** called Compare.

I picked those numbers. I thought looking at a gift card was a fairly good indication that you were shopping for somebody else. I also thought you might still be weighing up your options. In this particular case, presumably how much you like me.

Engage adds those points to the ones you've picked up on the other pages you've visited. By the time you open search, Gift Shopper might be the best fit for your visit.

I can then create a **segment** in Engage. I've called mine Tea gift shoppers and the rule for joining it is that Gift Shopper is active on your profile.

If I wanted to show you a different version of the homepage with a few suggestions for presents, I could do that in Umbraco. I can pick the segment and edit the content you'd see.

The bit I'd quite like to change is the order of the products you get back when you search for Earl Grey.

I gave that job to Relewise in chapter two. So how do I let Relewise know you're in that segment?

## Try buying me a present

I went through the results for Earl Grey and picked out two products. One is the Nemi tea we've been looking at for the last few chapters. The other is a Twinings tea caddy with a product name that could probably have done with a little editorial attention.

Try switching to Gift Shopper. Then leave the visitor alone and switch off the merchandising rule.

<!-- tea-example -->

There are two separate decisions in that example.

Somebody has decided that the things you've been doing on the website give us a reasonable indication that you're shopping for a gift. Somebody has also decided that, given the choice, they'd like to give a tea in a tin a little more prominence for those visitors.

I'm responsible for the second one. You have my personal preference for tins to thank for that.

The order of those two products is illustrative. I've taken the actual product cards out of the results page and made the rule fairly absolute so you can see what it does. In the shop there were 32 results when I tried the search. Giving one of them a boost doesn't guarantee it first place.

## What I've set up in Engage

I've created five personas in a group called Blendid tea shoppers. There's an Everyday Drinker, a Tea Explorer, a Herbal Fan, a Gift Shopper and a Home Brewer.

[![Blendid tea shopper scores in Engage. Everyday Drinker leads with 30 points, followed by Tea Explorer with 5.](/blendid/backoffice/personas.png)](/blendid/backoffice/personas.png)
*I appear to have done an exceptionally good job of convincing my own webshop that I drink tea every day.*

I also have four stages in a customer journey. Discover, Compare, Buy and Enjoy.

I particularly like having the last one in there. If you've just bought a bag of matcha and come back to find out what on earth you're supposed to do with the little bamboo whisk, I have a reasonably good opportunity to be useful to you.

Opening the basket tells me a little about how close you might be to placing an order. It seems a fairly ambitious basis for deciding that you're a Herbal Fan.

With 1,000 products and another 500 pieces of content, I took the liberty of writing an importer. The scores live in a [CSV file in the project](https://github.com/hjaltedaniel/Umbraco.Commerce.DemoStore/tree/Blendid-Revitalization/src/Umbraco.Commerce.DemoStore.Web/Engage), with the Umbraco document key in the first column. I can move the configuration between copies of the shop as long as I preserve those keys.

I can also open a page in the backoffice and change the scoring. I'd quite like the next person to disagree with me about the purpose of an article without having to send me a pull request.

## Getting the information into Relewise

In [the chapter about checkout](/blog/blendid-basket/) I mentioned that I'm using the external visitor ID from Engage as the temporary ID in Relewise. This is where that starts earning its keep.

I've added a little bit of code called `EngageProfileSync` to Blendid. It listens for changes in Engage, including pageviews, goal completions and changes to scoring.

One pageview can give me quite a few of those in very quick succession. I schedule one update for the visitor at the end of the request so I can read the resulting profile.

## What if I'm just having a look in the backoffice?

I'd quite like to be able to preview the webshop as a Gift Shopper in Engage without spending the next fortnight looking at tea caddies myself.

So before I send the profile update, I ask Engage whether personalisation is allowed for this request. If it isn't, I skip the update. I do the same if I'm previewing a segment or simulating one in Engage.

There's a small detail here that's worth pointing out. If I've already told Relewise that you're a Gift Shopper, skipping the next update won't remove you from that segment in Relewise. For that I need to send it something.

## How do I tell Relewise I've finished shopping?

I keep the names and IDs of the active personas and journey stages as user data in Relewise. For the segments I've used classifications. Here's the part of the code that updates one of them.

~~~csharp
user.Classifications![$"EngageSegment:{segment.Key:D}"] =
    active.Contains(segment.Key) ? segment.Name : null;
~~~

The slightly uninteresting looking `null` at the end is probably the bit I'd miss first.

I've told Relewise that you qualified for a segment. At some point I have to be able to tell it you've stopped qualifying. Otherwise I may be buying somebody a Christmas present for the rest of my life.

There's a wrinkle in my implementation. I loop through the segments I can get from Engage. If I've deleted the segment entirely, it won't be in that list. I'd need to clean up its classification separately.

## What can I actually see?

In one of my test visits I ended up on the Nemi Earl Grey page with Everyday Drinker and Compare active in Engage. I could find the corresponding classifications in Relewise under Everyday tea regulars and Comparing teas.

[![Active segments in Engage include Everyday tea regulars, Black Tea interest from Relewise and Comparing teas.](/blendid/backoffice/segments.png)](/blendid/backoffice/segments.png)
*That Black Tea segment in the middle is rather interesting. Relewise told Engage about that one. I’ll get to it in the next chapter.*

On another visit I ended up in the basket with Gift Shopper and Buy. Same webshop, different set of information available to work with.

That's the part of the example I've verified across both systems. The decision to favour a particular caddy is one I can make afterwards.

There are a couple of fairly practical consequences of doing the update this way. The search I've already returned to your browser can't benefit from something I send after the response. And when an editor previews a segment in the backoffice, I'd rather that didn't become a lasting personal interest of theirs. I skip preview and simulated segments and check the visitor's personalization permissions before sending the update.

## Would I use a persona for everything?

I have a fairly specific example of where I wouldn't.

If I search for Matcha, get distracted and leave the site, you could spend a little time working out whether that makes me a Tea Explorer or a Home Brewer.

Or, when I come back, you could save me the trouble of typing “Matcha” again.

In this case it's Relewise that knows about the search. The person I'd like to give the option of doing something about it is sitting in the Umbraco backoffice.

So I needed to get some information travelling in the other direction.
