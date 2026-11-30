let menuData = null;

async function loadMenuData() {
  if (menuData) return menuData;
  try {
    const response = await fetch('menu-data.json', { cache: 'no-cache' });
    menuData = await response.json();
    menuData.categories.forEach(c => c.items = c.items.filter(i => i.active !== false));
    menuData.samplers = menuData.samplers.filter(s => s.active !== false);
    return menuData;
  } catch (error) {
    console.error('Failed to load menu data:', error);
    return null;
  }
}

function renderTagIcons(tags = []) {
  const defs = menuData.dietaryTags || {};
  return tags
    .filter(tag => defs[tag])
    .map(tag => `<span class="diet-tag" role="img" aria-label="${defs[tag].label}" title="${defs[tag].label}">${defs[tag].emoji}</span>`)
    .join('');
}

function renderDietLegend(containerSelector) {
  const container = document.querySelector(`.${containerSelector}`);
  const defs = menuData.dietaryTags;
  if (!container || !defs) return;

  container.innerHTML = Object.values(defs)
    .map(def => `<span class="diet-legend-item"><span aria-hidden="true">${def.emoji}</span> ${def.label}</span>`)
    .join('');
}

function renderCategoryCards(containerSelector, layout = 'index') {
  if (!menuData) return;

  const container = document.querySelector(`.${containerSelector}, #${containerSelector}`);
  if (!container) return;

  menuData.categories.forEach(category => {
    if (category.items.length === 0) return;

    const article = document.createElement('article');
    article.className = layout === 'menu' ? 'menu-card' : 'menu-card menu-card--list';

    let html = '';

    if (layout === 'menu') {
      // Menu.html layout
      html += `
        <div class="menu-card-head">
          <h4 class="card-title">${category.emoji} ${category.name}</h4>
          ${category.servingSize ? `<span class="portion-pill">${category.servingSize}</span>` : ''}
        </div>
        <ul class="dish-list">
      `;

      category.items.forEach(item => {
        html += `
          <li class="dish-item">
            <span class="dish-name">${item.name}</span>
            <div class="dish-prices">
        `;
        item.portions.forEach(portion => {
          html += `<span class="price-badge"><small>${portion.size}</small>$${portion.price}</span>`;
        });
        html += `</div></li>`;
      });

      html += `</ul>`;

      if (category.note) {
        html += `<div class="toffee-note"><b>Authentic Family Recipes</b><br />${category.note}</div>`;
      }
    } else {
      // Index.html layout
      html += `
        <h3>${category.emoji} ${category.name}</h3>
        ${category.servingSize ? `<p class="serving-size">${category.servingSize}</p>` : ''}
        <ul class="dish-list">
      `;

      category.items.forEach(item => {
        const description = item.description
          ? `<small class="dish-desc">${item.description}</small>`
          : '';
        const addOns = (item.addOns || []).length
          ? `<small class="dish-addon">${item.addOns.map(a => `+$${a.price} ${a.name.toLowerCase()}`).join(' · ')}</small>`
          : '';
        html += `<li><span>${item.name}${renderTagIcons(item.tags)}${description}${addOns}</span><strong>`;
        item.portions.forEach((portion, idx) => {
          if (idx > 0) html += '<span class="portion-sep"> · </span>';
          html += `<span class="portion"><small>${portion.size}</small>$${portion.price}</span>`;
        });
        html += `</strong></li>`;
      });

      html += `</ul>`;
    }

    article.innerHTML = html;
    container.appendChild(article);
  });
}

function renderSamplers(containerSelector, layout = 'index') {
  if (!menuData) return;

  const container = document.querySelector(`.${containerSelector}, #${containerSelector}`);
  if (!container) return;

  const samplersByCategory = {};
  menuData.samplers.forEach(sampler => {
    if (!samplersByCategory[sampler.category]) {
      samplersByCategory[sampler.category] = [];
    }
    samplersByCategory[sampler.category].push(sampler);
  });

  Object.entries(samplersByCategory).forEach(([categoryName, samplers]) => {
    if (layout === 'menu') {
      // Menu.html layout
      const article = document.createElement('article');
      article.className = 'sampler-category-card';

      const firstSampler = samplers[0];
      let html = `
        <div class="sampler-header">
          <h4 class="sampler-category-title">${firstSampler.categoryEmoji} ${categoryName}</h4>
          <span class="sampler-category-badge">40 Packs / Boxes</span>
        </div>
        <div class="sampler-includes">
          <b>Each pack/box contains:</b> ${firstSampler.items.join(', ')}.
        </div>
        <div class="sampler-tiers">
      `;

      samplers.forEach((sampler, idx) => {
        const isFinal = idx === samplers.length - 1;
        html += `
          <div class="tier-box${isFinal ? ' tier-box--gold' : ''}">
            <div class="tier-tag">${sampler.tier}</div>
            <div class="tier-name">${sampler.name}</div>
            <div class="tier-price">$${sampler.price} <small>/ ${sampler.quantity}</small></div>
            <div class="tier-packaging">${sampler.packaging}</div>
          </div>
        `;
      });

      html += `</div>`;
      article.innerHTML = html;
      container.appendChild(article);
    } else {
      // Index.html layout
      samplers.forEach((sampler, idx) => {
        const article = document.createElement('article');
        article.className = idx === samplers.length - 1 ? 'bundle-card bundle-card--featured' : 'bundle-card';

        const badges = {
          "Glo's Favorite": "🍬 Glo's Favorite",
          "Best Seller": "🍬 Best Seller",
          "Elegant Set": "🍬 The Elegant Collection",
          "Bronze Set": "🥉 Bronze Gift Set",
          "Silver Set": "🥈 Silver Gift Set",
          "Gold Set": "🥇 Gold Gift Set"
        };

        const badgeText = badges[sampler.tier] || sampler.tier;
        const categoryName = sampler.category.replace(' Sampler Sets', '').replace(' Sets', '');

        let html = `
          <span class="bundle-badge">${badgeText}</span>
          <h3>${categoryName} ${sampler.name}</h3>
          <div class="bundle-price">
            <span class="price-amount">$${sampler.price}</span> <small>/ ${sampler.quantity}</small>
          </div>
          <p class="bundle-desc">
            An irresistible assortment of Gloria's most loved handmade sweets.
            Each pack contains one of the following:
          </p>
          <ul class="bundle-items">
        `;

        sampler.items.forEach(item => {
          html += `<li>${item}</li>`;
        });
        html += `<li>${sampler.packaging}</li></ul>`;

        // Add WhatsApp link
        const orderText = encodeURIComponent(`Hi Gloria! I'd like to order the ${categoryName} ${sampler.name}.`);
        html += `
          <a class="button" href="https://wa.me/19493932610?text=${orderText}" target="_blank" rel="noreferrer">
            Order ${categoryName} Box
          </a>
        `;

        article.innerHTML = html;
        container.appendChild(article);
      });
    }
  });
}

async function initMenu(layout = 'index') {
  await loadMenuData();
  if (menuData) {
    if (layout === 'menu') {
      renderCategoryCards('alacarte-grid', 'menu');
      renderSamplers('samplers-container', 'menu');
    } else {
      renderDietLegend('diet-legend');
      renderCategoryCards('menu-grid', 'index');
      renderSamplerCard('menu-grid');
    }
  }
}

// Shows each active sampler as its own card at the end of the menu grid.
function renderSamplerCard(containerSelector) {
  const container = document.querySelector(`.${containerSelector}`);
  if (!container) return;

  menuData.samplers.forEach(sampler => {
    const name = sampler.category.replace(' Sampler Sets', '').replace(' Sets', '');
    // The sampler's tags apply to every item in the box, so show them on each row
    const tagIcons = renderTagIcons(sampler.tags);
    const contents = sampler.items.map(item => `<li><span>${item}${tagIcons}</span></li>`).join('');

    const article = document.createElement('article');
    article.className = 'menu-card menu-card--list';
    article.innerHTML = `
      <h3>${sampler.categoryEmoji} ${name} Sampler</h3>
      <p class="serving-size">${sampler.quantity} · ${sampler.packaging}</p>
      <ul class="dish-list">${contents}</ul>
      <p class="sampler-price">$${sampler.price} <small>/ ${sampler.quantity}</small></p>`;
    container.appendChild(article);
  });
}
