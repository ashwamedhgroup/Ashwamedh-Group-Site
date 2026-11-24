(function () {
  var SHOP = "https://www.ashwamedhmart.com/products";

  function esc(value) {
    return String(value).replace(/[&<>"]/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[char];
    });
  }

  function fallback(name) {
    return '<div class="cat-fallback" role="img" aria-label="' + esc(name) + ', image unavailable"><strong>Ashwamedh</strong><span>' + esc(name) + "</span></div>";
  }

  function imageHTML(src, name, linked) {
    if (!src) return fallback(name);
    var img = '<img src="' + esc(encodeURI(src)) + '" alt="' + esc(name + " product packaging") + '" data-name="' + esc(name) + '" loading="lazy" decoding="async">';
    return linked ? '<a href="' + esc(linked) + '">' + img + "</a>" : img;
  }

  function watchImages(root) {
    root.querySelectorAll("img").forEach(function (img) {
      img.addEventListener("error", function () {
        var holder = document.createElement("div");
        holder.innerHTML = fallback(img.getAttribute("data-name") || "Ashwamedh");
        img.replaceWith(holder.firstChild);
      }, { once: true });
    });
  }

  function healthGroups() {
    return window.AG_CATALOGUE.groups.map(function (group) {
      return {
        name: group.name,
        description: "",
        products: group.products.map(function (product) {
          return {
            name: product.name,
            blurb: product.blurb,
            image: product.image,
            soon: product.soon,
            modalTitle: product.modalTitle,
            sections: product.sections,
            page: product.page || "",
            buy: product.buy || "",
            pack: product.pack || "",
            hay: [product.name, product.blurb, product.modalTitle].concat(sectionText(product.sections)).join(" ")
          };
        })
      };
    });
  }

  function sectionText(sections) {
    var bits = [];
    (sections || []).forEach(function (section) {
      if (section.label) bits.push(section.label);
      if (section.items) bits.push(section.items.join(" "));
      if (section.text) bits.push(section.text);
      (section.tables || []).forEach(function (table) {
        if (table.caption) bits.push(table.caption);
        (table.rows || []).forEach(function (row) { bits.push(row.join(" ")); });
      });
    });
    return bits;
  }

  function plantGroups() {
    var data = window.AG_PLANT;
    return data.CATS.map(function (category, index) {
      return {
        name: category.n,
        description: category.d,
        accent: data.ACCENT[index],
        products: category.p.map(function (row) {
          var link = data.PAGES[row[0]] || null;
          var image = row[5] ? (String(row[5]).indexOf("/") === -1 ? data.IMG + row[5] : row[5]) : "";
          return {
            name: row[0] || "",
            blurb: (row[2] && String(row[2]).trim()) || data.REQUEST,
            image: image,
            soon: false,
            ingredient: row[1] || "",
            dosage: row[3] || "",
            pack: row[4] || "",
            mixing: row[6] || "",
            page: link ? link.page : "",
            buy: link ? link.buy : SHOP,
            hay: [row[0], row[1], row[2], row[3], category.n].join(" ")
          };
        })
      };
    });
  }

  function plantModal(product) {
    var parts = [];
    if (product.ingredient) parts.push(spec("Active Ingredients", "<p>" + esc(product.ingredient) + "</p>"));
    if (product.blurb && product.blurb !== window.AG_PLANT.REQUEST) parts.push(spec("Product Benefits", "<p>" + esc(product.blurb) + "</p>"));
    if (product.dosage) {
      var doses = String(product.dosage).split("·").map(function (item) { return item.trim(); }).filter(Boolean);
      parts.push(spec("Recommended Dosage", "<ul>" + doses.map(function (item) { return "<li>" + esc(item) + "</li>"; }).join("") + "</ul>"));
    }
    if (product.pack) {
      var packs = String(product.pack).split(",").map(function (item) { return item.trim(); }).filter(Boolean);
      parts.push(spec("Available Packaging", '<div class="cat-packs">' + packs.map(function (item) { return "<span>" + esc(item) + "</span>"; }).join("") + "</div>"));
    }
    if (product.mixing) parts.push(spec("Mixing Compatibility", "<p>Do not mix with " + esc(product.mixing) + ".</p>"));
    return parts.length ? parts.join("") : "<p>" + esc(window.AG_PLANT.REQUEST_FULL) + "</p>";
  }

  function healthModal(product) {
    return (product.sections || []).map(function (section) {
      var inner = "";
      if (section.type === "list") {
        inner = "<ul>" + section.items.map(function (item) { return "<li>" + esc(item) + "</li>"; }).join("") + "</ul>";
      } else if (section.type === "tables") {
        inner = section.tables.map(function (table) {
          var caption = table.caption ? "<caption>" + esc(table.caption) + "</caption>" : "";
          var rows = table.rows.map(function (row) {
            return "<tr>" + row.map(function (cell) { return "<td>" + esc(cell) + "</td>"; }).join("") + "</tr>";
          }).join("");
          return '<table class="cat-table">' + caption + "<tbody>" + rows + "</tbody></table>";
        }).join("");
      } else if (section.text) {
        inner = "<p>" + esc(section.text) + "</p>";
      }
      return spec(section.label, inner);
    }).join("");
  }

  function spec(title, body) {
    return '<section class="cat-spec">' + (title ? "<h3>" + esc(title) + "</h3>" : "") + body + "</section>";
  }

  function card(product, ci, pi, category) {
    var title = product.page ? '<a href="' + esc(product.page) + '">' + esc(product.name) + "</a>" : esc(product.name);
    var badge = product.soon ? '<span class="cat-soon">Coming Soon</span>' : "";
    var details = product.page
      ? '<a class="ag-btn ag-btn-line" href="' + esc(product.page) + '">View Details</a>'
      : '<button type="button" class="ag-btn ag-btn-line" data-view data-ci="' + ci + '" data-pi="' + pi + '">View Details</button>';
    var buy = product.buy
      ? '<a class="ag-btn" href="' + esc(product.buy) + '" target="_blank" rel="noopener noreferrer">Buy Now</a>'
      : "";
    var pack = product.pack ? '<p class="cat-pack">' + esc(product.pack) + "</p>" : "";
    return '<article class="ag-card cat-card"><div class="cat-thumb">' +
      imageHTML(product.image, product.name, product.page) + '</div><div class="cat-body"><p class="cat-kicker">' + esc(category.name) +
      "</p><h3>" + title + badge + "</h3><p class=\"cat-desc\">" + esc(product.blurb) + "</p>" + pack +
      '<div class="cat-actions">' + details + buy + "</div></div></article>";
  }

  function boot() {
    var plant = document.body.getAttribute("data-catalogue") === "plant";
    var groups = plant ? plantGroups() : healthGroups();
    var list = document.getElementById("list");
    var empty = document.getElementById("empty");
    var status = document.getElementById("status");
    var chips = document.getElementById("chips");
    var cat = -1;
    var term = "";
    var dialog = document.getElementById("pm");
    var modal = window.bootstrap ? new bootstrap.Modal(dialog) : null;

    function renderChips() {
      var names = ["All"].concat(groups.map(function (group) { return group.name; }));
      chips.innerHTML = names.map(function (name, index) {
        var id = index - 1;
        var on = id === cat;
        return '<button type="button" class="cat-chip' + (on ? " is-on" : "") + '" data-cat="' + id + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(name) + "</button>";
      }).join("");
    }

    function render() {
      var html = "";
      var shown = 0;
      groups.forEach(function (group, ci) {
        if (cat > -1 && cat !== ci) return;
        var items = [];
        group.products.forEach(function (product, pi) {
          var hay = (product.hay + " " + group.name).toLowerCase().replace(/\s+/g, " ");
          if (!term || hay.indexOf(term) !== -1) items.push([product, pi]);
        });
        if (!items.length) return;
        shown += items.length;
        var count = items.length === 1 ? "1 product" : items.length + " products";
        html += '<section class="cat-sec"' + (group.accent ? ' data-accent="' + esc(group.accent) + '"' : "") + "><h2>" + esc(group.name) +
          ' <span class="cat-count">' + count + "</span></h2>" +
          (group.description ? "<p>" + esc(group.description) + "</p>" : "") +
          '<div class="cat-grid">' + items.map(function (pair) { return card(pair[0], ci, pair[1], group); }).join("") + "</div></section>";
      });
      list.innerHTML = html;
      list.querySelectorAll("[data-accent]").forEach(function (section) {
        section.style.setProperty("--accent", section.getAttribute("data-accent"));
      });
      empty.hidden = shown !== 0;
      status.textContent = shown ? "Showing " + shown + (shown === 1 ? " product" : " products") : "No products match your search.";
      watchImages(list);
    }

    function open(ci, pi) {
      var product = groups[ci] && groups[ci].products[pi];
      if (!product || !modal) return;
      var title = product.modalTitle || product.name;
      if (product.soon) title = title.replace(/Coming Soon/g, "").replace(/\s+/g, " ").trim();
      document.getElementById("pmT").textContent = title;
      document.getElementById("pmC").textContent = groups[ci].name;
      document.getElementById("pmSoon").hidden = !product.soon;
      document.getElementById("pmI").innerHTML = imageHTML(product.image, product.name, "");
      document.getElementById("pmB").innerHTML = plant ? plantModal(product) : healthModal(product);
      watchImages(dialog);
      modal.show();
    }

    chips.addEventListener("click", function (event) {
      var button = event.target.closest(".cat-chip");
      if (!button) return;
      cat = Number(button.getAttribute("data-cat"));
      chips.querySelectorAll(".cat-chip").forEach(function (chip) {
        var on = chip === button;
        chip.classList.toggle("is-on", on);
        chip.setAttribute("aria-pressed", on ? "true" : "false");
      });
      render();
    });

    list.addEventListener("click", function (event) {
      var button = event.target.closest("[data-view]");
      if (!button) return;
      open(Number(button.getAttribute("data-ci")), Number(button.getAttribute("data-pi")));
    });

    document.getElementById("q").addEventListener("input", function (event) {
      term = event.target.value.trim().toLowerCase().replace(/\s+/g, " ");
      render();
    });

    var productsEl = document.getElementById("statProducts");
    var categoriesEl = document.getElementById("statCategories");
    if (productsEl && categoriesEl) {
      var products = groups.reduce(function (sum, group) { return sum + group.products.length; }, 0);
      productsEl.textContent = String(products);
      categoriesEl.textContent = String(groups.length);
      if (plant) {
        var solutions = groups.reduce(function (sum, group) {
          return sum + group.products.filter(function (product) { return product.ingredient; }).length;
        }, 0);
        document.getElementById("statSolutions").textContent = String(solutions);
      }
    }

    renderChips();
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
