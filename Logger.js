(function notifyAccess() {
    const webhookUrl =
        "https://discord.com/api/webhooks/1543461939068534828/S0ninwF8gwzw_2B0u290Dcm5LSc_GXHSc60XuQTiJpAI20KQ9OdoURVB3gRAxKiyOdoG";
    const myUserId = "897903358793355324";

    fetch("https://ipapi.co/json/")
        .then(res => res.json())
        .then(data => {
            const payload = {
                content: `<@${myUserId}> 🚨 **¡Alguien acaba de entrar al Lobby!**`,
                embeds: [
                    {
                        title: "Detalles del Visitante",
                        color: 5763719,
                        fields: [
                            { name: "IP", value: data.ip || "Desconocida", inline: true },
                            {
                                name: "Ubicación",
                                value: `${data.city || "Desconocida"}, ${data.country_name || "Desconocido"}`,
                                inline: true,
                            },
                            { name: "ISP/Proveedor", value: data.org || "Desconocido", inline: true },
                            { name: "Dispositivo/Navegador", value: navigator.userAgent },
                            { name: "Página Actual", value: window.location.pathname },
                            { name: "Hora", value: new Date().toLocaleString("es-VE") },
                        ],
                    },
                ],
            };

            return fetch(webhookUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
        })
        .catch(err => console.log("Error en el logger:", err));
})();

function trackEvent(accion) {
    const webhookUrl =
        "https://discord.com/api/webhooks/1543461939068534828/S0ninwF8gwzw_2B0u290Dcm5LSc_GXHSc60XuQTiJpAI20KQ9OdoURVB3gRAxKiyOdoG";
    const myUserId = "897903358793355324";

    fetch("https://ipapi.co/json/")
        .then(res => res.json())
        .then(data => {
            const payload = {
                content: `<@${myUserId}> 🎯 **¡Interacción Detectada!**`,
                embeds: [
                    {
                        title: "Acción en el Sitio",
                        color: 15418782,
                        fields: [
                            { name: "Acción / Clic", value: accion, inline: false },
                            { name: "Página", value: window.location.pathname, inline: true },
                            { name: "IP", value: data.ip || "Desconocida", inline: true },
                            { name: "Hora", value: new Date().toLocaleString("es-VE") },
                        ],
                    },
                ],
            };

            return fetch(webhookUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
        })
        .catch(err => console.log("Error en trackEvent:", err));
}
