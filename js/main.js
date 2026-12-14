const $ = s => document.querySelector(s), H = $('#hd'), f = n => 'R$ ' + n.toFixed(2).replace('.', ',');
function sc() { const p = Math.min(scrollY / 140, 1); $('#lp').style.opacity = 1 - p; $('#lw').style.opacity = p; H.style.background = `rgba(255,255,255,${p})`; H.classList.toggle('dk', p > .5); H.classList.toggle('sh', p > .95) }
addEventListener('scroll', sc, { passive: true }); sc();
const m = $('#menu'), ov = $('#ov'), tg = o => { m.classList.toggle('open', o); ov.classList.toggle('open', o) };
$('#bg').onclick = () => tg(true); ov.onclick = () => tg(false); m.querySelector('.x').onclick = () => tg(false);
m.querySelectorAll('a').forEach(a => a.addEventListener('click', () => tg(false)));
const S = { q: '', max: 300, g: '', b: '' }, u = x => x, G = $('#grid'); let P = [];
function R() {
    const l = P.filter(p => p.nome.toLowerCase().includes(S.q) && p.preco_promocional <= S.max && (!S.g || p.genero == S.g) && (!S.b || p.marca == S.b));
    G.innerHTML = l.length ? l.map((p, i) => `<a class="c" style="animation-delay:${i * .05}s" href="produtos/${p.codigo}/index.html"><span class="tag">Frete grátis</span><img src="${p.foto}" alt="${p.nome}" loading="lazy"><div class="ci"><h3>${p.nome}</h3><div class="rt"><span class="st">${'★'.repeat(p.estrelas)}<i>${'★'.repeat(5 - p.estrelas)}</i></span> <small>(${p.avaliacoes})</small></div><s>${f(p.preco)}</s><b>${f(p.preco_promocional)}</b></div></a>`).join('') : '<p class="em">Nenhum relógio encontrado. Ajuste os filtros.</p>'
}
$('#q').oninput = e => { S.q = e.target.value.toLowerCase(); R() };
$('#pr').oninput = e => { S.max = +e.target.value; $('#pv').textContent = 'R$ ' + S.max; R() };
document.querySelectorAll('#gn button').forEach(b => b.onclick = () => { document.querySelectorAll('#gn button').forEach(x => x.classList.remove('on')); b.classList.add('on'); S.g = b.dataset.g; R() });
Promise.all([fetch('data/marcas.json').then(r => r.json()), fetch('data/produtos.json').then(r => r.json())]).then(([M, L]) => {
    P = L;
    $('#brands').innerHTML = M.map(b => `<button class="b" data-b="${b.nome}"><img src="${b.logo}" alt="${b.nome}"></button>`).join('');
    document.querySelectorAll('.b').forEach(b => b.onclick = () => { const on = !b.classList.contains('on'); document.querySelectorAll('.b').forEach(x => x.classList.remove('on')); b.classList.toggle('on', on); S.b = on ? b.dataset.b : ''; R(); $('#catalogo').scrollIntoView({ behavior: 'smooth' }) }); R()
}).catch(() => { G.innerHTML = '<p class="em">Não foi possível carregar os dados. Abra o site por um servidor (ex.: extensão Live Server).</p>' });
const C = [["Rafael M.", "Chegou em 3 dias e o acabamento é impecável. Parece muito mais caro!", "Obrigado, Rafael! Ficamos felizes que tenha gostado. Conte com a gente sempre."], ["Camila S.", "Comprei para presentear meu marido e ele não tira do pulso.", "Que presente lindo, Camila! Agradecemos a confiança."], ["Lucas P.", "Atendimento rápido no WhatsApp e frete grátis de verdade.", "Valeu, Lucas! Qualquer dúvida é só chamar."], ["Fernanda A.", "O dourado é lindo e a pulseira é super confortável.", "Obrigada, Fernanda! Esse modelo é um dos nossos favoritos."], ["Marcos T.", "Embalagem caprichada. Já indiquei para os amigos.", "Agradecemos a indicação, Marcos!"]];
const h = C.map(([u, t, r]) => `<div class="cm"><div class="u"><i>${u[0]}</i><b>${u}</b></div><p>${t}</p><div class="ad"><div class="u"><i class="a">T</i><b>templarios.relogios<em>Admin</em></b></div><p>${r}</p></div></div>`).join('');
$('#tr').innerHTML = h + h;
