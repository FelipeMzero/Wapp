// Função para formatar a data
function formatDate(timestamp) {
    if (timestamp && !isNaN(timestamp)) {
        let date = new Date(timestamp * 1000);
        return date.toLocaleString('pt-BR');
    }
    return "Desconhecido";
}

// Função para verificar a URL IPTV
function checkUrl() {
    const url = prompt("Digite a URL:").trim();

    if (!url.includes('?') || !url.includes('=')) {
        alert("Erro: A URL fornecida não contém parâmetros válidos.");
        return;
    }

    const params = new URLSearchParams(url.split('?')[1]);
    const username = params.get('username');
    const password = params.get('password');

    if (!username || !password) {
        alert("Erro: A URL fornecida não contém 'username' ou 'password'.");
        return;
    }

    const server = new URL(url).hostname;
    const apiUrl = `http://${server}/player_api.php?username=${username}&password=${password}`;

    fetch(apiUrl, {
        headers: {"User-Agent": "Mozilla/5.0"},
    })
    .then(response => response.json())
    .then(data => displayResult(data, server))
    .catch(error => {
        console.error(error);
        alert("Erro ao acessar a URL.");
    });
}

// Função para exibir os resultados
function displayResult(data, serverDnsOriginal) {
    try {
        const userInfo = data.user_info || {};
        const serverInfo = data.server_info || {};

        const creationDate = formatDate(userInfo.created_at);
        const expirationDate = formatDate(userInfo.exp_date);
        const allowedFormats = userInfo.allowed_output_formats?.join(', ') || "N/A";

        const portaHttp = serverInfo.port || '80';
        const portaHttps = serverInfo.https_port || '';
        const tipoPorta = (portaHttp === '80') ? "HTTP" : (portaHttps === '443') ? "HTTPS" : "Desconhecido";
        let dnsFinal = serverInfo.url || serverDnsOriginal;

        if (portaHttp !== '80') {
            dnsFinal += `:${portaHttp}`;
        }

        const output = `
            <h2>Informações da Conta</h2>
            <p><strong>Usuário:</strong> ${userInfo.username || 'N/A'}</p>
            <p><strong>Senha:</strong> ${userInfo.password || 'N/A'}</p>
            <p><strong>Criado em:</strong> ${creationDate}</p>
            <p><strong>Expira em:</strong> ${expirationDate}</p>
            <p><strong>Status:</strong> ${userInfo.status || 'N/A'}</p>
            <p><strong>Conexões:</strong> ${userInfo.active_cons || 0} / ${userInfo.max_connections || 'N/A'}</p>

            <h2>Informações do Servidor</h2>
            <p><strong>Host:</strong> ${serverInfo.url || 'N/A'}</p>
            <p><strong>Porta HTTP:</strong> ${portaHttp}</p>
            <p><strong>Porta HTTPS:</strong> ${portaHttps}</p>
            <p><strong>Protocolo:</strong> ${serverInfo.server_protocol || 'N/A'}</p>
            <p><strong>Porta RTMP:</strong> ${serverInfo.rtmp_port || 'N/A'}</p>
            <p><strong>Timezone:</strong> ${serverInfo.timezone || 'N/A'}</p>
            <p><strong>Hora Atual:</strong> ${serverInfo.time_now || 'N/A'}</p>
            <p><strong>Formatos Permitidos:</strong> ${allowedFormats}</p>
            <p><strong>DNS Utilizado:</strong> ${dnsFinal} (${tipoPorta})</p>
            <p><strong>Link M3U:</strong> <a href="http://${serverInfo.url || 'N/A'}:${portaHttp}/get.php?username=${userInfo.username || 'N/A'}&password=${userInfo.password || 'N/A'}&type=m3u" target="_blank">Link M3U</a></p>
        `;
        
        document.getElementById('output').innerHTML = output;
    } catch (e) {
        console.error(e);
        alert("Erro ao exibir os resultados.");
    }
}

// Função para analisar o arquivo M3U online
function analyzeM3UOnline() {
    const url = prompt("Digite a URL do arquivo .txt online:").trim();

    fetch(url)
    .then(response => response.text())
    .then(content => {
        const groupTitles = content.match(/group-title="([^"]+)"/g);
        const count = {};

        groupTitles?.forEach(group => {
            const groupName = group.split('"')[1].split(/[:|,]/)[0].replace('⭐', '').trim();
            if (groupName) {
                count[groupName] = (count[groupName] || 0) + 1;
            }
        });

        let output = '<h2>Dados Extraídos:</h2>';
        for (const [group, quantity] of Object.entries(count)) {
            output += `<p><strong>${group}:</strong> ${quantity}</p>`;
        }

        document.getElementById('output').innerHTML = output;
    })
    .catch(error => {
        console.error(error);
        alert("Erro ao baixar o arquivo M3U.");
    });
}
