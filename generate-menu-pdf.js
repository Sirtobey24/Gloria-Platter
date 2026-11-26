#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const menuData = JSON.parse(fs.readFileSync('menu-data.json', 'utf8'));
menuData.categories.forEach(c => c.items = c.items.filter(i => i.active !== false));
menuData.samplers = menuData.samplers.filter(s => s.active !== false);
const logoBase64 = fs.readFileSync('images/NewLogo.png', 'base64');
const logoDataUrl = `data:image/png;base64,${logoBase64}`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Glo's Sweet Shop - Full Menu &amp; Samplers</title>
  <style>
    @import url("https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&display=swap");

    @page {
      size: letter portrait;
      margin: 0;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    :root {
      --ink: #162c25;
      --forest: #203b32;
      --forest-dark: #13241f;
      --cream: #fcf9f2;
      --paper: #ffffff;
      --orange: #d96e43;
      --orange-dark: #b64c23;
      --gold: #dfb050;
      --gold-light: #fef8eb;
      --gold-border: #ebd5a3;
      --line: #e6dcce;
      --line-subtle: #eee5d8;
      --muted: #5e6d67;
      --muted-dark: #374640;
    }

    html, body {
      width: 8.5in;
      background: var(--cream);
      color: var(--ink);
      font-family: "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 11px;
      line-height: 1.4;
    }

    .page {
      width: 8.5in;
      padding: 0.32in 0.36in 0.28in 0.36in;
      display: flex;
      flex-direction: column;
      justify-content: flex-start;
      gap: 10px;
      position: relative;
      background: var(--cream);
      page-break-after: always;
    }

    .page-border {
      position: absolute;
      top: 0.12in;
      left: 0.12in;
      right: 0.12in;
      bottom: 0.12in;
      border: 1.5px solid var(--forest);
      border-radius: 12px;
      pointer-events: none;
      opacity: 0.28;
    }

    .page-border-inner {
      position: absolute;
      top: 0.16in;
      left: 0.16in;
      right: 0.16in;
      bottom: 0.16in;
      border: 0.75px dashed var(--gold);
      border-radius: 9px;
      pointer-events: none;
      opacity: 0.55;
    }

    header {
      text-align: center;
      margin-bottom: 8px;
      position: relative;
      z-index: 1;
    }

    .brand-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      margin-bottom: 6px;
    }

    .logo-container {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .logo-container img {
      width: 155%;
      height: auto;
      object-fit: cover;
    }

    .brand-title {
      font-family: "Playfair Display", Georgia, serif;
      font-size: 22px;
      font-weight: 700;
      color: var(--forest);
      line-height: 1.1;
      letter-spacing: -0.01em;
      margin: 0;
    }

    .brand-tagline {
      font-size: 8px;
      font-weight: 500;
      letter-spacing: 0.05em;
      color: var(--muted);
      margin: 3px 0 0 0;
      display: block;
    }

    .sub-banner {
      display: block;
      text-align: center;
      margin-top: 4px;
    }

    .sub-banner .divider-line {
      display: none;
    }

    .sub-banner span {
      font-size: 8px;
      font-weight: 500;
      letter-spacing: 0.05em;
      color: var(--muted);
      display: block;
      margin: 2px 0;
    }

    .section-label {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
      position: relative;
      z-index: 2;
    }

    .section-label h3 {
      font-family: "Playfair Display", Georgia, serif;
      font-size: 11px;
      font-weight: 700;
      color: var(--forest);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      white-space: nowrap;
    }

    .section-label .bar {
      flex: 1;
      height: 1px;
      background: var(--line);
    }

    .alacarte-grid {
      display: grid;
      grid-template-columns: 1.08fr 0.88fr 1.04fr;
      gap: 8px;
      margin-bottom: 8px;
      position: relative;
      z-index: 2;
    }

    .menu-card {
      background: var(--paper);
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 8px;
      box-shadow: 0 2px 6px rgba(32, 59, 50, 0.03);
    }

    .menu-card-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1.2px solid var(--line);
      padding-bottom: 4px;
      margin-bottom: 4px;
    }

    .card-title {
      font-size: 10.5px;
      font-weight: 700;
      color: var(--forest);
      margin: 0;
    }

    .portion-pill {
      font-size: 7px;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.02em;
      font-weight: 500;
    }

    .dish-list {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .dish-item {
      display: flex;
      flex-direction: column;
      gap: 1px;
      margin-bottom: 3px;
      padding-bottom: 3px;
      border-bottom: 0.5px solid var(--line-subtle);
    }

    .dish-item:last-child {
      border-bottom: none;
      margin-bottom: 0;
      padding-bottom: 0;
    }

    .dish-name {
      font-size: 9px;
      font-weight: 600;
      color: var(--ink);
    }

    .dish-prices {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
    }

    .price-badge {
      display: inline-block;
      font-size: 7.5px;
      background: linear-gradient(135deg, #fff5e6 0%, #fffaf0 100%);
      border: 0.75px solid var(--orange);
      border-radius: 3px;
      padding: 2.5px 5px;
      color: var(--orange);
      font-weight: 700;
      white-space: nowrap;
    }

    .price-badge small {
      color: var(--muted);
      font-weight: 500;
    }

    .toffee-note {
      font-size: 6.5px;
      color: var(--muted-dark);
      margin-top: 3px;
      padding-top: 3px;
      border-top: 0.5px dashed var(--line);
    }

    .samplers-container {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 6px;
      position: relative;
      z-index: 1;
    }

    .sampler-category-card {
      background: var(--paper);
      border: 1.2px solid #dfd3c3;
      border-radius: 8px;
      padding: 8px 10px;
      box-shadow: 0 2px 6px rgba(32, 59, 50, 0.04);
    }

    .sampler-header {
      margin-bottom: 4px;
    }

    .sampler-category-title {
      font-size: 10.5px;
      font-weight: 700;
      color: var(--forest);
      margin: 0 0 3px 0;
    }

    .sampler-category-badge {
      font-size: 7.5px;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.02em;
    }

    .sampler-includes {
      font-size: 8px;
      color: var(--ink);
      margin-bottom: 5px;
      line-height: 1.3;
    }

    .sampler-tiers {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 4px;
    }

    .tier-box {
      background: #faf8f3;
      border: 1px solid var(--line);
      border-radius: 5px;
      padding: 5px 6px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .tier-box--gold {
      border-color: #e5c378;
      background: #fffdf7;
    }

    .tier-tag {
      font-size: 7px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: var(--orange-dark);
      margin-bottom: 2px;
    }

    .tier-name {
      font-weight: 700;
      font-size: 9.5px;
      color: var(--forest);
      line-height: 1.1;
      margin-bottom: 2px;
    }

    .tier-price {
      font-size: 11.5px;
      font-weight: 700;
      font-family: "Playfair Display", Georgia, serif;
      color: var(--orange);
      margin-bottom: 2px;
    }

    .tier-price small {
      font-size: 7.5px;
      font-family: "DM Sans", sans-serif;
      color: var(--muted);
      font-weight: 600;
    }

    .tier-packaging {
      font-size: 7px;
      color: var(--muted-dark);
      line-height: 1.3;
      border-top: 1px dashed #ebd8c8;
      padding-top: 3px;
      margin-top: 3px;
    }

    .order-footer {
      background: linear-gradient(135deg, var(--forest), var(--forest-dark));
      color: #ffffff;
      border-radius: 6px;
      padding: 6px 10px;
      margin-top: 6px;
      position: relative;
      z-index: 2;
      font-size: 7px;
    }

    .footer-col-left h4 {
      font-family: "Playfair Display", Georgia, serif;
      font-size: 10.5px;
      color: var(--gold);
      margin-bottom: 2px;
    }

    .footer-col-left p {
      font-size: 8px;
      color: #d6e1d9;
      line-height: 1.3;
    }

    .footer-col-right {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 5px;
      font-size: 8px;
      color: #e4ece7;
      margin-top: 5px;
    }

    .policy-item {
      display: flex;
      align-items: center;
      gap: 3px;
    }

    .policy-item b {
      color: var(--gold);
    }

    .bottom-copyright {
      text-align: center;
      font-size: 7.5px;
      color: var(--muted);
      margin-top: 4px;
      position: relative;
      z-index: 2;
    }
  </style>
</head>

<body>
  <div class="page">
    <div class="page-border"></div>
    <div class="page-border-inner"></div>

    <header>
      <div class="brand-wrap">
        <div class="logo-container">
          <img src="${logoDataUrl}" alt="Glo's Sweet Shop Logo" />
        </div>
        <div>
          <h1 class="brand-title">Glo's Sweet Shop by Ms. Gloria</h1>
          <div class="brand-tagline">
            Baked Sweet · Sealed Fresh · Joy in Every Bite
          </div>
        </div>
      </div>
      <div class="sub-banner">
        <span class="divider-line"></span>
        <span>Handcrafted Delicacies &amp; Gift Samplers Menu</span>
        <span class="divider-line"></span>
      </div>
    </header>

    <div class="section-label">
      <h3>Handcrafted Sweets, Cakes &amp; Cookies</h3>
      <div class="bar"></div>
    </div>

    <main class="alacarte-grid">
      ${menuData.categories.map(category => `
        <section class="menu-card">
          <div class="menu-card-head">
            <h4 class="card-title">${category.emoji} ${category.name}</h4>
            <span class="portion-pill">${category.servingSize}</span>
          </div>
          <ul class="dish-list">
            ${category.items.map(item => `
              <li class="dish-item">
                <span class="dish-name">${item.name}</span>
                <div class="dish-prices">
                  ${item.portions.map(p => `<span class="price-badge"><small>${p.size}</small>$${p.price}</span>`).join('')}
                </div>
              </li>
            `).join('')}
          </ul>
          ${category.note ? `<div class="toffee-note"><b>Authentic Family Recipes</b><br />${category.note}</div>` : ''}
        </section>
      `).join('')}
    </main>

    <div class="section-label">
      <h3>Curated Gift &amp; Event Sampler Boxes</h3>
      <div class="bar"></div>
    </div>

    <section class="samplers-container">
      ${(() => {
        const categories = {};
        menuData.samplers.forEach(s => {
          if (!categories[s.category]) categories[s.category] = [];
          categories[s.category].push(s);
        });
        return Object.entries(categories).map(([catName, samplers]) => `
          <article class="sampler-category-card">
            <div class="sampler-header">
              <h4 class="sampler-category-title">${samplers[0].categoryEmoji} ${catName}</h4>
              <span class="sampler-category-badge">40 Packs / Boxes</span>
            </div>
            <div class="sampler-includes">
              <b>Each pack/box contains:</b> ${samplers[0].items.join(', ')}.
            </div>
            <div class="sampler-tiers">
              ${samplers.map((s, i) => `
                <div class="tier-box${i === samplers.length - 1 ? ' tier-box--gold' : ''}">
                  <div class="tier-tag">${s.tier}</div>
                  <div class="tier-name">${s.name}</div>
                  <div class="tier-price">$${s.price} <small>/ ${s.quantity}</small></div>
                  <div class="tier-packaging">${s.packaging}</div>
                </div>
              `).join('')}
            </div>
          </article>
        `).join('');
      })()}
    </section>

    <footer class="order-footer">
      <div class="footer-col-left">
        <h4>Freshness &amp; Quality Guarantee</h4>
        <p>
          All items prepared fresh to order with cherished family recipes
          &amp; premium ingredients. Sealed for freshness.
        </p>
      </div>
      <div class="footer-col-right">
        <div class="policy-item">
          ⏱️ <span><b>7 Days Notice:</b> Fresh made to order</span>
        </div>
        <div class="policy-item">
          💬 <span><b>Place order:</b> WhatsApp: (949) 393-2610</span>
        </div>
        <div class="policy-item">
          💳 <span><b>Payment:</b> Zelle: glow949393@gmail.com</span>
        </div>
        <div class="policy-item">
          📦 <span><b>Pickup:</b> Available for all orders</span>
        </div>
      </div>
    </footer>

    <div class="bottom-copyright">
      © 2026 Glo's Sweet Shop · Prices locked upon order confirmation ·
      Handcrafted with Love &amp; Joy
    </div>
  </div>
</body>
</html>`;

// Write temp HTML file
fs.writeFileSync('/tmp/menu-pdf-temp.html', html);

// Generate PDF using Chrome headless
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const outputPath = path.join(__dirname, "Glo's Sweet Shop Menu.pdf");

try {
  execSync(`"${chromePath}" --headless --disable-gpu --print-to-pdf="${outputPath}" file:///tmp/menu-pdf-temp.html`, {
    stdio: 'pipe'
  });

  console.log(`✓ PDF generated: ${outputPath}`);
  fs.unlinkSync('/tmp/menu-pdf-temp.html');
} catch (error) {
  console.error('Error generating PDF:', error.message);
  process.exit(1);
}
