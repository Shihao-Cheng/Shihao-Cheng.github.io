import { highlightSearchTerm } from "./highlight-search-term.js";

document.addEventListener("DOMContentLoaded", function () {
  const input = document.getElementById("bibsearch");
  if (!input) return;
  // Author names may contain line breaks or span several inline elements.
  const normalize = (text) => text.replace(/\s+/g, " ").trim().toLowerCase();
  const selector = "ol.bibliography > li";
  const papers = Array.from(document.querySelectorAll(selector), (element) => ({
    element,
    // Keep full names searchable even when the visible byline uses initials.
    text: normalize([element.textContent, ...Array.from(element.querySelectorAll(".author abbr[title]"), (name) => name.title)].join(" ")),
  }));

  const filterItems = (value) => {
    const searchTerm = normalize(value);
    document.querySelectorAll(".bibliography.unloaded").forEach((element) => element.classList.remove("unloaded"));
    papers.forEach(({ element, text }) => element.classList.toggle("unloaded", !text.includes(searchTerm)));
    if (CSS.highlights) highlightSearchTerm({ search: searchTerm, selector });

    document.querySelectorAll("h2.bibliography").forEach(function (element) {
      let iterator = element.nextElementSibling; // get next sibling element after h2, which can be h3 or ol
      let hideFirstGroupingElement = true;
      // iterate until next group element (h2), which is already selected by the querySelectorAll(-).forEach(-)
      while (iterator && iterator.tagName !== "H2") {
        if (iterator.tagName === "OL") {
          const ol = iterator;
          const unloadedSiblings = ol.querySelectorAll(":scope > li.unloaded");
          const totalSiblings = ol.querySelectorAll(":scope > li");

          if (unloadedSiblings.length === totalSiblings.length) {
            ol.previousElementSibling.classList.add("unloaded"); // Add the '.unloaded' class to the previous grouping element (e.g. year)
            ol.classList.add("unloaded"); // Add the '.unloaded' class to the OL itself
          } else {
            hideFirstGroupingElement = false; // there is at least some visible entry, don't hide the first grouping element
          }
        }
        iterator = iterator.nextElementSibling;
      }
      // Add unloaded class to first grouping element (e.g. year) if no item left in this group
      if (hideFirstGroupingElement) {
        element.classList.add("unloaded");
      }
    });
  };

  let timeoutId;
  const updateInputField = () => {
    clearTimeout(timeoutId);
    const hashValue = decodeURIComponent(window.location.hash.substring(1)); // Remove the '#' character
    input.value = hashValue;
    filterItems(hashValue);
  };

  // Wait for a short pause before searching.
  input.addEventListener("input", function () {
    clearTimeout(timeoutId); // Clear the previous timeout
    timeoutId = setTimeout(() => filterItems(this.value), 180);
  });

  window.addEventListener("hashchange", updateInputField); // Update the filter when the hash changes

  updateInputField(); // Update filter when page loads
});
