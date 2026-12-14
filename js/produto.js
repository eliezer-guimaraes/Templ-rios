const f = n => 'R$ ' + n.toFixed(2).replace('.', ',');
const u = x => /^https?:/.test(x) ? x : '../../' + x;
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
}[char]));

const getDescription = () => {
    const element = document.getElementById('product-description');
    if (!element) return null;
    try { return JSON.parse(element.textContent); } catch (_) { return null; }
};

fetch('../../data/produtos.json').then(r => r.json()).then(async products => {
    const p = products.find(x => x.codigo == document.body.dataset.id);
    if (!p) throw new Error('Produto não encontrado');

    document.title = p.nome + ' | Templários Relógios';
    const description = getDescription() || {};
    const photos = [...new Set(Array.isArray(p.fotos) && p.fotos.length ? p.fotos : [p.foto])].map(u);
    const thumbnails = photos.map((photo, i) => `
        <button class="pg-thumb${i === 0 ? ' active' : ''}" type="button" data-index="${i}" aria-label="Ver foto ${i + 1}">
            <img src="${escapeHtml(photo)}" alt="${escapeHtml(p.nome)} - foto ${i + 1}">
        </button>`).join('');

    let comments = [];
    try {
        const response = await fetch('./comments.json');
        if (response.ok) comments = await response.json();
    } catch (_) {}

    const storageKey = 'comments-' + p.codigo;
    let localComments = [];
    try { localComments = JSON.parse(localStorage.getItem(storageKey) || '[]'); } catch (_) {}
    comments = [...localComments, ...comments];

    const commentCards = comments.map(comment => {
        const images = Array.isArray(comment.imagens) ? comment.imagens.map(image =>
            `<img src="${escapeHtml(image)}" alt="Foto enviada por ${escapeHtml(comment.usuario)}">`
        ).join('') : '';
        const avatar = comment.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(comment.usuario || 'Cliente')}&background=c9a24b&color=ffffff&size=128`;
        const stars = Math.max(1, Math.min(5, Number(comment.estrelas) || 5));
        return `<article class="review-card">
            <div class="review-head">
                <img class="review-avatar" src="${escapeHtml(avatar)}" alt="Foto de ${escapeHtml(comment.usuario)}">
                <div><strong>${escapeHtml(comment.usuario)}</strong><span>${escapeHtml(comment.data)}</span></div>
                <span class="review-stars" aria-label="${stars} estrelas">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</span>
            </div>
            <p>${escapeHtml(comment.texto)}</p>
            ${images ? `<div class="review-images">${images}</div>` : ''}
        </article>`;
    }).join('');

    const features = description.features || [
        'Caixa resistente e acabamento refinado',
        'Mostrador com marcadores claros',
        'Pulseira confortável para uso diário',
        'Ideal para trabalho, lazer e ocasiões especiais'
    ];
    const performance = description.performance || [
        ['Conforto', 'Uso prolongado sem desconforto', 'Excelente'],
        ['Acabamento', 'Detalhes precisos e elegantes', 'Excelente'],
        ['Visibilidade', 'Marcadores claros no mostrador', 'Muito bom'],
        ['Versatilidade', 'Combina com diferentes estilos', 'Excelente']
    ];
    const performanceRows = performance.map(row =>
        `<tr><td>${escapeHtml(row[0])}</td><td>${escapeHtml(row[1])}</td><td>${escapeHtml(row[2])}</td></tr>`
    ).join('');

    document.getElementById('pd').innerHTML = `
        <div class="pg">
            <img class="ph" id="main-photo" src="${escapeHtml(photos[0])}" alt="${escapeHtml(p.nome)}">
            <div class="pg-thumbs" aria-label="Fotos do produto">${thumbnails}</div>
        </div>
        <div class="product-info">
            <small>${escapeHtml(p.marca)} · Cód. ${escapeHtml(p.codigo)}</small>
            <h1>${escapeHtml(p.nome)}</h1>
            <div class="rt"><span class="st">${'★'.repeat(p.estrelas)}<i>${'★'.repeat(5 - p.estrelas)}</i></span> <small>(${p.avaliacoes} avaliações)</small></div>
            <span class="tag">Frete grátis</span>
            <div class="pr"><s>${f(p.preco)}</s><b>${f(p.preco_promocional)}</b></div>
            <p>${escapeHtml(p.descricao)}</p>
            <a class="btn whatsapp-btn" href="https://wa.me/5511999999999?text=${encodeURIComponent('Quero o ' + p.codigo + ' - ' + p.nome)}" target="_blank">
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.6 0 .3 5.3.3 11.8c0 2.1.5 4.1 1.6 5.9L.1 24l6.5-1.7c1.7.9 3.6 1.4 5.5 1.4 6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.2-6.1-3.4-8.4zm-8.4 18.2c-1.7 0-3.4-.5-4.9-1.3l-.4-.2-3.8 1 1-3.7-.3-.4a9.7 9.7 0 0 1-1.5-5.3c0-5.4 4.4-9.8 9.9-9.8 2.6 0 5.1 1 7 2.9a9.7 9.7 0 0 1 2.9 6.9c0 5.5-4.5 9.9-9.9 9.9zm5.4-7.4c-.3-.2-1.7-.9-2-.9-.3-.1-.5-.2-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-1.7-.8-2.8-1.5-3.9-3.4-.3-.5.3-.5.8-1.6.1-.2 0-.4 0-.6l-.9-2.1c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.3 1.4 3.5c.2.2 2.4 3.7 5.9 5.2.8.3 1.5.5 2 .7.8.3 1.6.2 2.2.1.7-.1 1.7-.7 1.9-1.3.2-.6.2-1.2.2-1.3-.1-.1-.3-.2-.6-.3z"/></svg>
                Fazer Pedido no WhatsApp
            </a>
        </div>
        <section class="product-details">
            <h2>Descrição detalhada</h2>
            <p>${escapeHtml(description.intro || `O ${p.nome} combina design sofisticado, praticidade e excelente acabamento para o uso diário.`)}</p>
            <h3>Características principais</h3>
            <div class="details-grid">
                <img src="${escapeHtml(description.image ? u(description.image) : photos[0])}" alt="Detalhe de ${escapeHtml(p.nome)}">
                <ul>${features.map(feature => `<li>${escapeHtml(feature)}</li>`).join('')}</ul>
            </div>
            <h3>Tabela de performance</h3>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Característica</th><th>Desempenho</th><th>Avaliação</th></tr></thead>
                    <tbody>${performanceRows}</tbody>
                </table>
            </div>
            <h3>Apresentação do produto</h3>
            <video controls playsinline preload="metadata" poster="${escapeHtml(photos[0])}">
                <source src="${escapeHtml(description.video || '../../assets/banner.mp4')}" type="video/mp4">
            </video>
        </section>
        <section class="reviews">
            <div class="reviews-title"><h2>Comentários de clientes</h2><span>${comments.length} avaliações</span></div>
            <div id="review-list">${commentCards || '<p>Nenhum comentário disponível.</p>'}</div>
            <form class="review-form" id="review-form">
                <h3>Faça um comentário</h3>
                <label>Seu nome<input type="text" name="usuario" required maxlength="60" placeholder="Digite seu nome"></label>
                <fieldset class="star-rating">
                    <legend>Quantidade de estrelas</legend>
                    ${[5,4,3,2,1].map(stars => `<label><input type="radio" name="estrelas" value="${stars}" ${stars === 5 ? 'checked' : ''} required><span>★</span></label>`).join('')}
                </fieldset>
                <label>Seu comentário<textarea name="texto" required maxlength="1000" rows="5" placeholder="Conte sua experiência com o produto"></textarea></label>
                <label>Adicionar fotos <small>(opcional)</small><input type="file" name="imagens" accept="image/*" multiple></label>
                <button class="btn review-submit" type="submit">Publicar avaliação</button>
            </form>
        </section>
    `;

    const mainPhoto = document.getElementById('main-photo');
    document.querySelectorAll('.pg-thumb').forEach(thumbnail => {
        thumbnail.addEventListener('click', () => {
            document.querySelectorAll('.pg-thumb').forEach(item => item.classList.remove('active'));
            thumbnail.classList.add('active');
            mainPhoto.src = photos[Number(thumbnail.dataset.index)];
        });
    });

    document.getElementById('review-form').addEventListener('submit', async event => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const files = [...data.getAll('imagens')].filter(file => file && file.size);
        const images = await Promise.all(files.slice(0, 4).map(file => new Promise(resolve => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => resolve('');
            reader.readAsDataURL(file);
        })));
        const nome = String(data.get('usuario')).trim();
        const comment = {
            usuario: nome,
            data: new Date().toLocaleDateString('pt-BR'),
            estrelas: Number(data.get('estrelas')),
            texto: String(data.get('texto')).trim(),
            imagens: images.filter(Boolean),
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(nome)}&background=c9a24b&color=ffffff&size=128`
        };
        localComments.unshift(comment);
        try { localStorage.setItem(storageKey, JSON.stringify(localComments)); }
        catch (_) { alert('O limite de armazenamento do navegador foi atingido. Remova fotos e tente novamente.'); return; }
        window.location.reload();
    });
}).catch(() => {
    document.getElementById('pd').innerHTML = '<p>Não foi possível carregar o produto. Abra o site por um servidor (ex.: extensão Live Server).</p>';
});
