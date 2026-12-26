---
'@caustic-ui/react': minor
'@caustic-ui/catalog': patch
---

Every accessible name of `Table` and `FileUpload` can be set, so a page in another language has no English left in them.

- **`Table`**: `selectAllLabel` ("Select all"), `selectRowLabel` (a function of the row name, "Select Mina"), and `previousLabel` and `nextLabel` for the pager ("Previous page", "Next page").
- **`FileUpload`**: `uploadingLabel` (a function of the file name, "Uploading photo.png"), `cancelLabel` ("Cancel upload") and `removeLabel` ("Remove"), which is also the text of the button on a failed row.

**What to change in your code.** Nothing. The values in brackets are the defaults, as before.
