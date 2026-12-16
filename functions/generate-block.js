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

  const mode = data.mode || "acc";
  const f1 = esc(data.f1);
  const f2 = esc(data.f2);
  const f3 = esc(data.f3);
  const f4 = esc(data.f4);
  const f5 = esc(data.f5);

  let html = "";

  if (mode === "acc") {
    const bodyText = f2.replace(/\n/g, "<br>");
    html = `<details style="background:#f8f9fa; border:1px solid #ddd; border-left: 4px solid ${f3}; border-radius: 8px; padding:12px 16px; margin:12px 0;">
  <summary style="cursor: pointer; font-weight:bold; color: #111;">${f1}</summary>
  <div style="margin-top:10px; line-height:1.6; color:#333;">${bodyText}</div>
</details>`;
  } else if (mode === "card") {
    const descText = f2.replace(/\n/g, "<br>");
    html = `<div style="background:#ffffff; border:1px solid #e5e7eb; border-top:4px solid ${f5}; border-radius: 10px; padding: 20px; max-width: 360px; box-shadow: 0 4px 12px rgba(0,0,0,0.06);">
  <h3 style="margin:0 0 8px 0; color: #111;">${f1}</h3>
  <p style="margin:0 0 15px 0; color: #4b5563; font-size:0.95rem; line-height:1.5;">${descText}</p>
  <a href="${f4}" target="_blank" style="display: inline-block; background:${f5}; color:#ffffff; padding: 9px 16px; border-radius:6px; text-decoration:none; font-weight:bold; font-size:0.9rem;">${f3}</a>
</div>`;
  } else if (mode === "img") {
    const widthVal = parseInt(f3, 10) || 220;
    const alignVal = ["left", "center", "right"].includes(data.f4) ? data.f4 : "center";
    html = `<div style="text-align:${alignVal}; margin:15px 0;">
  <img src="${f1}" alt="${f2}" style="width:${widthVal}px; max-width: 100%; border-radius: 8px; box-shadow: 0 8px 20px rgba(0,0,0,0.18);">
</div>`;
  } else if (mode === "dl") {
    html = `<a href="${f1}" download style="display:inline-block; background:${f3}; color:#ffffff; padding:12px 22px; border-radius: 8px; text-decoration:none; font-weight:bold; font-family:system-ui, sans-serif;">
  ${f2}
</a>`;
  } else if (mode === "imp") {
    html = `<section style="font-family:system-ui, sans-serif; line-height:1.6; color: #222; max-width: 700px;">
  <h2>Impressum</h2>
  <p><strong>Angaben gemäß § 5 DDG:</strong><br>${f1}<br>${f2}<br>${f3}</p>
  <p><strong>Kontakt:</strong><br>Telefon: ${f5}<br>E-Mail: ${f4}</p>
  <p><strong>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV:</strong><br>${f1}, Anschrift wie oben.</p>
</section>`;
  }

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ html })
  };
};
