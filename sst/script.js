"use strict";

const examples = {
  binding: {
    model: "BLIP-3o 4B", prefix: "blip3o4b",
    prompt: "a penguin and three pink cows",
    note: "The base model entangles the requested animals. SST separates the penguin from the pink cows.",
  },
  coverage: {
    model: "BLIP-3o 8B", prefix: "blip3o8b",
    prompt: "a candle to the left of a brown kangaroo to the left of a toy",
    note: "The base model omits the toy. SST restores the requested object and its place in the composition.",
  },
  separation: {
    model: "Show-o2 7B", prefix: "showo27b",
    prompt: "a white violin and a red bicycle",
    note: "The base and LoRA outputs entangle the violin and bicycle. SST generates them as distinct objects.",
  },
  spatial: {
    model: "BAGEL", prefix: "bagel",
    prompt: "a metal clock on top of a bear",
    note: "The base model depicts a clock being held. SST places the clock on top of the bear, as requested.",
  },
};

const tabs = Array.from(document.querySelectorAll("[data-example]"));
const panel = document.getElementById("example-panel");

function selectExample(tab) {
  const example = examples[tab.dataset.example];
  tabs.forEach((item) => {
    const selected = item === tab;
    item.classList.toggle("active", selected);
    item.setAttribute("aria-selected", String(selected));
    item.tabIndex = selected ? 0 : -1;
  });
  panel.setAttribute("aria-labelledby", tab.id);
  document.getElementById("example-model").textContent = example.model;
  document.getElementById("example-prompt").textContent = `“${example.prompt}”`;
  document.getElementById("example-note").textContent = example.note;
  for (const [variant, label] of [["base", "base model"], ["lora", "LoRA fine-tuning"], ["ours", "SST"]]) {
    const img = document.getElementById(`example-${variant}`);
    img.src = `assets/${example.prefix}_${variant}.webp`;
    img.alt = `${example.model} ${label} output for “${example.prompt}”`;
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectExample(tab));
  tab.addEventListener("keydown", (event) => {
    let next;
    if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    else return;
    event.preventDefault();
    selectExample(tabs[next]);
    tabs[next].focus();
  });
});

// Preload the remaining examples so tabs can switch without a visible network delay.
Object.values(examples).forEach(({prefix}) => {
  ["base", "lora", "ours"].forEach((variant) => {
    const image = new Image();
    image.src = `assets/${prefix}_${variant}.webp`;
  });
});

const dialog = document.getElementById("image-dialog");
const enlargedImage = document.getElementById("enlarged-image");
document.querySelectorAll(".image-button").forEach((button) => {
  button.addEventListener("click", () => {
    const image = button.querySelector("img");
    enlargedImage.src = image.currentSrc || image.src;
    enlargedImage.alt = image.alt;
    document.getElementById("image-dialog-caption").textContent = image.alt;
    dialog.showModal();
  });
});
document.getElementById("close-image").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener("close", () => {
  enlargedImage.removeAttribute("src");
});

document.getElementById("copy-citation").addEventListener("click", async () => {
  const citation = document.getElementById("citation-text").textContent;
  const status = document.getElementById("copy-status");
  const button = document.getElementById("copy-citation");
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(citation);
    } else {
      const text = document.createElement("textarea");
      text.value = citation;
      text.style.position = "fixed";
      text.style.left = "-10000px";
      document.body.appendChild(text);
      text.select();
      const copied = document.execCommand("copy");
      text.remove();
      if (!copied) throw new Error("Copy unavailable");
    }
    button.textContent = "Copied";
    status.textContent = "BibTeX copied to clipboard.";
    window.setTimeout(() => { button.textContent = "Copy"; status.textContent = ""; }, 2500);
  } catch {
    const range = document.createRange();
    range.selectNodeContents(document.getElementById("citation-text"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = "Citation selected. Press ⌘C or Ctrl+C to copy.";
  }
});
