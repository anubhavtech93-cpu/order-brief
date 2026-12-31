# Order Brief

An offline enquiry-draft builder for custom-gift sellers. It turns a product, variant, quantity, requested date, PIN code and optional personalization into a readable message that the seller can review and paste into WhatsApp.

## Run

Open `index.html` in a modern browser. Keep `style.css` and `brief.js` in the same folder. No installation, server, account or API key is required.

1. Enter the details or choose **Try sample** for fictional data.
2. Select **Build draft**, then review the preview.
3. Select **Copy draft** and paste into your own WhatsApp conversation. If clipboard access is blocked, the page selects the text so you can copy it manually.

The page never sends messages, requests a phone number or photo, or saves entries. It does not check actual PIN serviceability, stock, price or delivery dates. Confirm those separately. Entries are cleared when the page is closed or refreshed. Use only the information needed for the enquiry.

## Checks

With Node.js 18 or newer:

```sh
node --test brief.test.js
node --check brief.js
```

The tests cover draft formatting, required fields, numeric boundaries, date validity, leading-zero PINs, and Hindi/emoji/multiline notes. PIN validation checks format only, not real postal codes.

## Files

- `index.html`: accessible form and preview
- `style.css`: responsive layout
- `brief.js`: validation, draft generation and clipboard handling
- `brief.test.js`: built-in Node test suite

## Attribution

Original project created with AI assistance. Review and adapt it for your own workflow.
