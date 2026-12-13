(function () {
  function boot() {
    document.querySelectorAll("[data-creed-bundle]").forEach(initBundle);
  }

  function initBundle(root) {
    var dataNode = root.querySelector("[data-bundle-variants]");
    var form = root.querySelector("[data-bundle-form]") || root.querySelector("form.cb-options");
    var dynamicBox = root.querySelector("[data-cb-dynamic]");
    function showDynamic(on) { if (!dynamicBox) return; dynamicBox.classList.toggle("is-disabled", !on); dynamicBox.setAttribute("aria-disabled", on ? "false" : "true"); }
    if (!dataNode || !form) return;

    var variants;
    try {
      variants = JSON.parse(dataNode.textContent);
    } catch (error) {
      return;
    }

    var idInput = form.querySelector("[data-bundle-id]");
    var submit = form.querySelector("[data-bundle-submit]");
    var priceNode = root.querySelector("[data-bundle-price]");
    var compareNode = root.querySelector("[data-bundle-compare]");
    var saveNode = root.querySelector("[data-bundle-save]");
    var pendingLabel = root.getAttribute("data-label-pending") || "Select both sizes";
    var addLabel = root.getAttribute("data-label-add") || "Add to cart";
    var soldLabel = root.getAttribute("data-label-soldout") || "Sold out";

    function selectedValues() {
      return Array.prototype.map.call(
        root.querySelectorAll("[data-bundle-option]"),
        function (group) {
          var pressed = group.querySelector('[aria-pressed="true"]');
          return pressed ? pressed.getAttribute("data-value") : null;
        }
      );
    }

    function paint(variant, complete) {
      if (!complete) {
        idInput.value = "";
        submit.disabled = true;
        submit.textContent = pendingLabel;
        showDynamic(false);
        return;
      }

      if (!variant || !variant.available) {
        idInput.value = "";
        submit.disabled = true;
        submit.textContent = soldLabel;
        showDynamic(false);
        return;
      }

      idInput.value = String(variant.id);
      submit.disabled = false;
      submit.textContent = addLabel;
      showDynamic(true);

      if (priceNode) priceNode.textContent = variant.price_label;
      if (compareNode) {
        compareNode.hidden = !variant.compare_label;
        if (variant.compare_label) compareNode.textContent = variant.compare_label;
      }
      if (saveNode) {
        saveNode.hidden = !variant.save_label;
        if (variant.save_label) saveNode.textContent = variant.save_label;
      }
    }

    function updatePieces() {
      var groups = root.querySelectorAll("[data-bundle-piece]");
      var complete = groups.length > 0;
      var summary = [];

      Array.prototype.forEach.call(groups, function (group) {
        var pressed = group.querySelector('[aria-pressed="true"]');
        var input = group.querySelector("[data-piece-input]");
        var pieceName = (group.querySelector(".cb-option__name") || {}).textContent || "";
        if (!pressed) {
          complete = false;
          if (input) input.value = "";
          return;
        }
        if (input) input.value = pressed.getAttribute("data-value");
        summary.push(pieceName.trim() + " " + pressed.getAttribute("data-value"));
      });

      var summaryNode = root.querySelector("[data-bundle-summary]");
      if (!complete) {
        idInput.value = "";
        submit.disabled = true;
        submit.textContent = pendingLabel;
        showDynamic(false);
        if (summaryNode) summaryNode.hidden = true;
        return;
      }

      var variant = variants.find(function (item) { return item.available; }) || variants[0];
      idInput.value = variant ? String(variant.id) : "";
      submit.disabled = !idInput.value;
      submit.textContent = addLabel;
      showDynamic(true);
      if (summaryNode) {
        summaryNode.hidden = false;
        summaryNode.textContent = summary.join(" + ");
      }
    }

    function update() {
      if (root.getAttribute("data-bundle-mode") === "pieces") {
        updatePieces();
        return;
      }

      var values = selectedValues();
      var complete = values.length > 0 && values.every(Boolean);
      var match = null;

      if (complete) {
        match = variants.find(function (variant) {
          return variant.options.every(function (option, index) {
            return option === values[index];
          });
        });
      }

      paint(match, complete);
    }

    root.addEventListener("click", function (event) {
      var button = event.target.closest(".cb-size");
      if (!button || !root.contains(button)) return;
      var group = button.closest("[data-bundle-option]");
      if (!group) return;

      Array.prototype.forEach.call(group.querySelectorAll(".cb-size"), function (size) {
        var selected = size === button;
        size.setAttribute("aria-pressed", selected ? "true" : "false");
      });

      update();
    });

    form.addEventListener("submit", function (event) {
      if (!idInput.value) event.preventDefault();
    });

    if (root.getAttribute("data-bundle-mode") !== "pieces" && root.querySelectorAll("[data-bundle-option]").length === 0) {
      var only = variants[0];
      paint(only, true);
    } else {
      update();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();

(function () {
  function initGallery(root) {
    var track = root.querySelector("[data-cb-track]");
    if (!track) return;
    var slides = track.querySelectorAll("[data-cb-slide]");
    var thumbs = root.querySelectorAll("[data-cb-thumb]");
    var prev = root.querySelector("[data-cb-prev]");
    var next = root.querySelector("[data-cb-next]");
    function current() {
      return Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
    }
    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: i * track.clientWidth, behavior: "smooth" });
    }
    function update() {
      var i = current();
      thumbs.forEach(function (t, n) { t.classList.toggle("is-active", n === i); });
      if (prev) prev.disabled = i <= 0;
      if (next) next.disabled = i >= slides.length - 1;
    }
    if (prev) prev.addEventListener("click", function () { go(current() - 1); });
    if (next) next.addEventListener("click", function () { go(current() + 1); });
    thumbs.forEach(function (t) {
      t.addEventListener("click", function () { go(parseInt(t.getAttribute("data-cb-thumb"), 10)); });
    });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(current() + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(current() - 1); }
    });
    var timer;
    track.addEventListener("scroll", function () { clearTimeout(timer); timer = setTimeout(update, 60); });
    update();
  }
  function start() { document.querySelectorAll("[data-cb-gallery]").forEach(initGallery); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

(function () {
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-cb-open-fit]');
    if (!btn) return;
    e.preventDefault();
    var input = document.getElementById(btn.getAttribute('data-cb-open-fit'));
    if (!input) return;
    if (!input.checked) input.click();
    var box = input.closest('.block-accordion');
    if (box) box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
