---
'@caustic-ui/catalog': minor
'@caustic-ui/cli': minor
---

The first title of a public page is `text-display-lg` (48px), so the first window leads. Inside `stacked-section-page`, `plan` and `compose` say so for the first title of the section in `opening`, whichever section that is, with `gap-display-desc` to the text below it in `text-prose`. Every later title over a whole section keeps `text-display` (36px), and nothing changes inside a product.

Below 720px both sizes step down by themselves, to 36px and 30px, so the page needs no size of its own for a narrow window. The title takes up to three lines; what does not fit goes into the text that follows.

In the opening chapter the lead had the size of the headline. Under a title of 48px it is a short text in `text-prose`; in later chapters the two still share one size.

`@caustic-ui/catalog` exports `holdsPageTitle`, and `publicPageHeading` takes `first`.
