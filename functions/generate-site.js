exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Nur POST erlaubt" }) };
  }

  let data;
  try {
    data = JSON.parse(event.body);
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: "Ungültige Daten" }) };
  }

  const userKey = (data.licenseKey || "").trim();
  const MASTER_KEY = "Sophie_II*/2014";
  const GUMROAD_PRODUCT_ID = "DEINE_GUMROAD_PRODUKT_ID";

  if (!userKey) {
    return { statusCode: 401, body: JSON.stringify({ error: "Bitte gib deinen Lizenzschlüssel ein." }) };
  }

  let isValid = (userKey === MASTER_KEY);

  if (!isValid) {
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
      return {
        statusCode: 500,
        body: JSON.stringify({ error: "Lizenzserver gerade nicht erreichbar." })
      };
    }
  }

  if (!isValid) {
    return {
      statusCode: 401,
      body: JSON.stringify({ error: "Ungültiger oder gesperrter Lizenzschlüssel!" })
    };
  }

  const palettes = {
    dark:  { bg: '#0f172a', card: '#1e293b', text: '#f1f5f9', muted: '#94a3b8', accent: '#c084fc', btnText: '#000' },
    paper: { bg: '#faf6f0', card: '#ffffff', text: '#292524', muted: '#57534e', accent: '#9a3412', btnText: '#fff' },
    rose:  { bg: '#fff1f2', card: '#ffffff', text: '#4c0519', muted: '#881337', accent: '#e11d48', btnText: '#fff' },
    ocean: { bg: '#f0f9ff', card: '#ffffff', text: '#0c4a6e', muted: '#0369a1', accent: '#0284c7', btnText: '#fff' }
  };

  function esc(str) {
    return String(str || "").replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  const p = palettes[data.theme] || palettes.dark;
  const author = esc(data.author);
  const tagline = esc(data.tagline);
  const bookTitle = esc(data.bookTitle);
  const bookDesc = esc(data.bookDesc).replace(/\n/g, '<br>');
  const buyLink = esc(data.buyLink);
  const btnLabel = esc(data.btnLabel);
  const bio = esc(data.bio).replace(/\n/g, '<br>');
  const extraTitle = esc(data.extraTitle);
  const extraHtml = data.extraHtml || "";
  const contact = esc(data.contact);
  const imprint = data.imprint || "";
  const privacy = data.privacy || "";
  const year = new Date().getFullYear();

  const html = `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${author} – Offizielle Autorenseite</title>
  <style>
    html { scroll-behavior: smooth; }
    body { margin: 0; font-family: Georgia, serif; background: ${p.bg}; color: ${p.text}; line-height: 1.6; }
    nav { background: ${p.card}; padding: 14px 20px; text-align: center; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 10px rgba(0,0,0,0.12); font-family: system-ui, sans-serif; }
    nav a { color: ${p.text}; text-decoration: none; margin: 0 14px; font-weight: 600; font-size: 0.95rem; }
    nav a:hover { color: ${p.accent}; }
    header { text-align: center; padding: 60px 20px 40px 20px; border-bottom: 1px solid rgba(128,128,128,0.2); }
    h1 { margin: 0; font-size: 2.4rem; color: ${p.accent}; }
    .tagline { font-style: italic; color: ${p.muted}; font-size: 1.1rem; margin-top: 8px; }
    .container { max-width: 800px; margin: 0 auto; padding: 30px 20px; }
    .card { background: ${p.card}; padding: 30px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); margin-bottom: 30px; border-top: 4px solid ${p.accent}; scroll-margin-top: 70px; }
    h2 { margin-top: 0; color: ${p.accent}; font-family: system-ui, sans-serif; font-size: 1.3rem; }
    .btn { display: inline-block; background: ${p.accent}; color: ${p.btnText}; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-family: system-ui, sans-serif; font-weight: bold; margin-top: 10px; }
    footer { text-align: center; padding: 30px 20px 50px 20px; font-size: 0.9rem; color: ${p.muted}; font-family: system-ui, sans-serif; border-top: 1px solid rgba(128,128,128,0.2); }
    .legal-wrap { max-width: 800px; margin: 20px auto 0 auto; text-align: left; }
    details.legal { background: ${p.card}; color: ${p.text}; border: 1px solid rgba(128,128,128,0.3); border-radius: 8px; padding: 12px 16px; margin-bottom: 10px; }
    details.legal summary { cursor: pointer; font-weight: bold; color: ${p.accent}; }
    details.legal .legal-content { margin-top: 12px; font-size: 0.88rem; line-height: 1.5; }
  </style>
</head>
<body>
  <nav>
    <a href="#buch">Buch</a>
    <a href="#ueber-mich">Über mich</a>
    ${extraTitle ? `<a href="#extras">${extraTitle}</a>` : ''}
    <a href="#rechtliches">Impressum &amp; Datenschutz</a>
  </nav>

  <header>
    <h1>${author}</h1>
    <div class="tagline">${tagline}</div>
  </header>

  <div class="container">
    <div class="card" id="buch">
      <h2>${bookTitle}</h2>
      <p>${bookDesc}</p>
      ${buyLink ? `<a class="btn" href="${buyLink}" target="_blank">${btnLabel}</a>` : ''}
    </div>

    <div class="card" id="ueber-mich">
      <h2>Über mich</h2>
      <p>${bio}</p>
    </div>

    ${extraTitle ? `
    <div class="card" id="extras">
      <h2>${extraTitle}</h2>
      ${extraHtml}
    </div>` : ''}
  </div>

  <footer id="rechtliches">
    <div>Kontakt: ${contact} &bull; &copy; ${year} ${author}</div>
    <div class="legal-wrap">
      <details class="legal">
        <summary>Impressum anzeigen</summary>
        <div class="legal-content">${imprint}</div>
      </details>
      <details class="legal">
        <summary>Datenschutzerklärung anzeigen</summary>
        <div class="legal-content">${privacy}</div>
      </details>
    </div>
  </footer>
</body>
</html>`;

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ html })
  };
};
