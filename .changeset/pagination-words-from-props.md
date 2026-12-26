---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

**Breaking: `Pagination` writes no English words.** The previous and next buttons are chevrons only by default, as with `stepLabel="icon"`, which is now the default. Their height, minimum width and accessible names stay.

New props: `previousLabel` and `nextLabel` name the two buttons (default "Previous page" and "Next page"), and `pageLabel` names a page number (default "Page n"). With `stepLabel="text"` the two labels are also written beside the chevrons. A button without its label stays a chevron.

**What to change in your code.** To bring the words back, give them:

```tsx
<Pagination pageCount={12} stepLabel="text" previousLabel="Prev" nextLabel="Next" />
```

The written word is then also the accessible name of the button, so "Prev" replaces "Previous page" for a screen reader. In a page in another language, set all three labels:

```tsx
<Pagination
  pageCount={12}
  aria-label="Seiten"
  previousLabel="Vorherige Seite"
  nextLabel="Nächste Seite"
  pageLabel={(page) => `Seite ${page}`}
/>
```

In a right-to-left page the chevrons of `Pagination`, of the `Table` pager and of the `Calendar` header now point outward.
