(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.OrderBrief = api;
  if (typeof document !== "undefined") api.bind(document);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const line = value => String(value ?? "").replace(/\s+/gu, " ").trim();
  const notesText = value => String(value ?? "").replace(/\r\n?/g, "\n").trim();
  function localDate(date = new Date()) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")].join("-");
  }
  function isDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00Z");
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
  function buildBrief(input, today = localDate()) {
    const product = line(input.product), variant = line(input.variant);
    const quantity = line(input.quantity), pin = line(input.pin), date = line(input.date);
    const notes = notesText(input.notes);
    const errors = [];
    if (!product || product.length > 100) errors.push("Enter a product name (up to 100 characters).");
    if (variant.length > 80) errors.push("Keep the variant under 81 characters.");
    if (!/^\d{1,4}$/.test(quantity) || Number(quantity) < 1) errors.push("Enter a whole quantity from 1 to 9999.");
    if (!/^\d{6}$/.test(pin)) errors.push("Enter a 6-digit PIN code.");
    if (!isDate(date) || date < today) errors.push("Choose a valid need-by date today or later.");
    if (notes.length > 1000) errors.push("Keep notes under 1001 characters.");
    if (errors.length) return { errors, message: "" };
    const message = [
      "Hello! I'd like to enquire about a custom order.",
      "",
      "Product: " + product,
      ...(variant ? ["Variant: " + variant] : []),
      "Quantity: " + Number(quantity),
      "Need by: " + date,
      "PIN code: " + pin,
      ...(notes ? ["Personalization: " + notes] : []),
      "",
      "Please confirm availability, total price and whether delivery by the requested date is possible. Thank you!"
    ].join("\n");
    return { errors: [], message };
  }
  function bind(doc) {
    const form = doc.getElementById("brief-form");
    if (!form) return;
    const output = doc.getElementById("output"), copy = doc.getElementById("copy");
    const errors = doc.getElementById("errors"), status = doc.getElementById("status");
    const date = doc.getElementById("date");
    date.min = localDate();
    let draft = "";
    function invalidate() {
      draft = "";
      output.textContent = "Your draft will appear here.";
      copy.disabled = true;
      errors.hidden = true;
      errors.textContent = "";
      status.textContent = "";
    }
    form.addEventListener("input", invalidate);
    form.addEventListener("submit", event => {
      event.preventDefault();
      invalidate();
      const values = Object.fromEntries(new FormData(form).entries());
      const result = buildBrief(values);
      if (result.errors.length) {
        errors.textContent = result.errors.join(" ");
        errors.hidden = false;
        return;
      }
      draft = result.message;
      output.textContent = draft;
      copy.disabled = false;
      status.textContent = "Draft ready to review.";
    });
    doc.getElementById("sample").addEventListener("click", () => {
      const next = new Date();
      next.setDate(next.getDate() + 7);
      const sample = { product: "Photo frame", variant: "Walnut / A5", quantity: "2",
        pin: "012345", date: localDate(next), notes: "Add “जन्मदिन मुबारक 🎉” on the front." };
      for (const [key, value] of Object.entries(sample)) form.elements.namedItem(key).value = value;
      invalidate();
      status.textContent = "Fictional sample loaded. Select Build draft.";
    });
    doc.getElementById("reset").addEventListener("click", () => {
      form.reset();
      invalidate();
      status.textContent = "Form cleared.";
    });
    copy.addEventListener("click", async () => {
      if (!draft) return;
      try {
        if (!globalThis.navigator?.clipboard?.writeText) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(draft);
        status.textContent = "Copied. Paste it into WhatsApp when ready.";
      } catch {
        const range = doc.createRange();
        range.selectNodeContents(output);
        const selection = doc.getSelection();
        if (selection) { selection.removeAllRanges(); selection.addRange(range); }
        output.focus();
        status.textContent = "Text selected. Use your device’s Copy command.";
      }
    });
  }
  return { localDate, isDate, buildBrief, bind };
});
