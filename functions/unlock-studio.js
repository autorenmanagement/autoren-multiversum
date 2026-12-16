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
  if (!userKey) {
    return { statusCode: 401, body: JSON.stringify({ error: "Bitte gib deinen Lizenzschlüssel ein." }) };
  }

  const MASTER_KEY = "Sophie_II*/2014";
  const GUMROAD_PRODUCT_ID = "DEINE_GUMROAD_PRODUKT_ID";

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
      return { statusCode: 500, body: JSON.stringify({ error: "Lizenzserver nicht erreichbar." }) };
    }
  }

  if (!isValid) {
    return { statusCode: 401, body: JSON.stringify({ error: "Ungültiger oder gesperrter Lizenzschlüssel!" }) };
  }

  const protectedStudioHtml = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px; border-bottom:1px solid #333; padding-bottom:12px;">
      <div>
        <h1 style="color:#03dac6; margin:0; font-size:1.6rem;">✨ Autoren-Webseiten-Studio (Vollversion)</h1>
        <p style="color:#aaa; margin:4px 0 0 0; font-size:0.9rem;">Lizenz aktiv • Alle Werkzeuge freigeschaltet</p>
      </div>
      <button onclick="logoutStudio()" style="background:#333; color:#fff; border:none; padding:8px 14px; border-radius:6px; cursor:pointer;">Abmelden</button>
    </div>

    <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(260px, 1fr)); gap:16px;">
      <div style="background:#1e1e1e; border:1px solid #333; border-top:4px solid #bb86fc; border-radius:8px; padding:18px;">
        <h3 style="margin-top:0; color:#bb86fc;">🪄 Autoren-Webseiten-Zauberstab</h3>
        <p style="color:#ccc; font-size:0.9rem; line-height:1.5;">Erstellt komplette Autorenseiten inkl. Buch-Ankündigung, Navigation &amp; Impressum-Footer.</p>
        <a href="zauberstab.html" style="display:inline-block; background:#bb86fc; color:#000; padding:9px 15px; border-radius:6px; text-decoration:none; font-weight:bold;">Werkzeug öffnen →</a>
      </div>

      <div style="background:#1e1e1e; border:1px solid #333; border-top:4px solid #03dac6; border-radius:8px; padding:18px;">
        <h3 style="margin-top:0; color:#03dac6;">🧭 Navigations-Generator</h3>
        <p style="color:#ccc; font-size:0.9rem; line-height:1.5;">Baut individuelle Menüleisten für mehrseitige Projekte inkl. Einsteiger-Spickzettel.</p>
        <button onclick="openTool('nav')" style="background:#03dac6; color:#000; border:none; padding:9px 15px; border-radius:6px; cursor:pointer; font-weight:bold;">Hier im Studio öffnen →</button>
      </div>

      <div style="background:#1e1e1e; border:1px solid #333; border-top:4px solid #ffb74d; border-radius:8px; padding:18px;">
        <h3 style="margin-top:0; color:#ffb74d;">🧱 5-in-1 Web-Bausteine</h3>
        <p style="color:#ccc; font-size:0.9rem; line-height:1.5;">Leseproben-Akkordeon, Buchkacheln, Cover-Bilder, PDF-Downloads &amp; Impressum.</p>
        <button onclick="openTool('blocks')" style="background:#ffb74d; color:#000; border:none; padding:9px 15px; border-radius:6px; cursor:pointer; font-weight:bold;">Hier im Studio öffnen →</button>
      </div>
    </div>

    <div id="toolWorkspace" style="margin-top:24px;"></div>
  `;

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ html: protectedStudioHtml })
  };
};
