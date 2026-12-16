exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Nur POST erlaubt" }) };
  }

  let data;
  try {
    data = JSON.parse(event.body);
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: "Ungültige Anfrage" }) };
  }

  const userKey = (data.licenseKey || "").trim();
  const MASTER_KEY = "Sophie_II*/2014";
  const GUMROAD_PRODUCT_ID = "DEINE_GUMROAD_PRODUKT_ID";

  let isValid = (userKey === MASTER_KEY);

  if (!isValid && userKey) {
    try {
      const verifyRes = await fetch("https://gumroad.com", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          product_id: GUMROAD_PRODUCT_ID,
          license_key: userKey,
          increment_uses_count: "false"
        })
      });
      const verifyData = await verifyRes.json();
      if (verifyData.success && !verifyData.purchase.refunded && !verifyData.purchase.chargebacked) {
        isValid = true;
      }
    } catch (err) {
      return { statusCode: 500, body: JSON.stringify({ error: "Lizenzserver nicht erreichbar." }) };
    }
  }

  if (!isValid) {
    return { statusCode: 401, body: JSON.stringify({ error: "Bitte zuerst im Studio mit einem gültigen Lizenzschlüssel anmelden!" }) };
  }

  function esc(str) {
    return String(str || "").replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  const brand = esc(data.brand).trim();
  const mode = data.styleMode || "classic";
  const accent = esc(data.accent || "#6200ee");
  const activeIdx = parseInt(data.activeIndex, 10);
  const items = Array.isArray(data.items) ? data.items : [];

  let bg = '#ffffff', text = '#1f2937', border = '#e5e7eb';
  if (mode === 'dark') { bg = '#0f172a'; text = '#f1f5f9'; border = '#1e293b'; }
  if (mode === 'paper') { bg = '#faf6f0'; text = '#292524'; border = '#e7e5e4'; }

  const linksHtml = items.map((it, idx) => {
    const isAct = idx === activeIdx;
    let linkStyle = `text-decoration:none; font-weight:600; font-size:0.95rem; padding:8px 14px; border-radius:6px; transition:0.2s; `;
    if (mode === 'pill') {
      linkStyle += isAct
        ? `background:${accent}; color:#ffffff;`
        : `background:rgba(128,128,128,0.12); color:${text};`;
    } else {
      linkStyle += isAct
        ? `color:${accent}; border-bottom:2px solid ${accent}; border-radius:0;`
        : `color:${text};`;
    }
    return `    <a href="${esc(it.url)}" style="${linkStyle}">${esc(it.label)}</a>`;
  }).join('\n');

  const brandHtml = brand
    ? `  <div style="font-weight:bold; font-size:1.15rem; color:${accent}; font-family:Georgia, serif;">${brand}</div>\n`
    : '';

  const code = `<!-- Start Navigation -->
<nav style="background:${bg}; border-bottom:1px solid ${border}; padding:14px 24px; display:flex; flex-wrap:wrap; justify-content:${brand ? 'space-between' : 'center'}; align-items:center; gap:12px; font-family:system-ui, sans-serif; position:sticky; top:0; z-index:100;">
${brandHtml}  <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
${linksHtml}
  </div>
</nav>
<!-- Ende Navigation -->`;

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ html: code })
  };
};
