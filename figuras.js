// Figuras do guia original. Cada item: [número da pergunta após a qual aparece, arquivo, legenda, descrição]
const FIGURAS = {
  1: [[5,"tempos","Quanto dura “um tempo, dois tempos e metade de um tempo”","1 tempo é 1 ano (12 meses); 2 tempos, 24 meses; meio tempo, 6 meses; total de 3,5 anos ou 42 meses."]],
  2: [[7,"nomes","Os nomes hebreus, os nomes babilônicos e seus significados","Tabela com os nomes de Daniel e seus três amigos e o significado de cada um."]],
  3: [[6,"estatua","A estátua e os quatro impérios","Cabeça de ouro: Babilônia. Peito e braços de prata: Medo-Pérsia. Ventre e quadris de bronze: Grécia. Pernas de ferro e pés de ferro e barro: Roma."]],
  8: [[6,"animais","A estátua de Daniel 2 e os animais de Daniel 7","Babilônia: leão com asas. Medo-Pérsia: urso. Grécia: leopardo. Roma: animal terrível."]],
  9: [[2,"tribos","Os povos que se estabeleceram no território de Roma","Alamanos, francos, borguinhões, suevos, visigodos, anglo-saxões, lombardos, vândalos, ostrogodos e hérulos, com datas e nações que formaram."]],
  11:[[2,"santuario","O santuário terrestre no deserto","Ilustração do tabernáculo cercado pelo acampamento de Israel."]],
  12:[[7,"semanas69","As 69 semanas: de 457 a.C. até 27 d.C.","7 semanas até 408 a.C. e mais 62 semanas até 27 d.C., total de 483 anos."],
      [9,"semanas70","As 70 semanas completas","Última semana: de 27 d.C. a 34 d.C., com o ano 31 d.C. na metade."],
      [10,"anos2300","A linha do tempo dos 2.300 anos","De 457 a.C. a 1844 d.C.: 70 semanas (490 anos) e mais 1.810 anos."]],
  14:[[4,"generais","Os generais de Alexandre e a divisão dos reinos","Cassandro: oeste. Lisímaco: norte. Seleuco: leste. Ptolomeu: sul."]]
};

(function(){
  const css = document.createElement("style");
  css.textContent = `
  .figura{margin:0 0 14px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:10px;text-align:center}
  .figura button{display:block;width:100%;padding:0;cursor:zoom-in}
  .figura img{max-width:100%;height:auto;border-radius:8px}
  .figura figcaption{font-family:'Alegreya Sans',Arial,sans-serif;font-size:14px;color:var(--muted);margin-top:6px;line-height:1.4}
  .zoom{width:96vw;max-width:1200px;max-height:92vh;padding:0;border:0;border-radius:14px}
  .zoom::backdrop{background:rgba(5,12,28,.85)}
  .zoom form{position:sticky;top:0;left:0;text-align:right;padding:8px;background:#0f2247}
  .zoom form button{color:#fff;font:700 15px Arial,sans-serif;padding:6px 12px}
  .zoom div{overflow:auto;max-height:calc(92vh - 52px);padding:8px}
  .zoom img{display:block;margin:auto;width:max(100%,900px);height:auto}`;
  document.head.append(css);

  const zoom = document.createElement("dialog");
  zoom.className = "zoom";
  zoom.innerHTML = '<form method="dialog"><button>Fechar ×</button></form><div><img alt=""></div>';
  document.body.append(zoom);

  const anterior = renderLesson;
  renderLesson = function(i){
    anterior(i);
    const cartoes = [...document.querySelectorAll("#questionList .card")];
    (FIGURAS[i+1] || []).forEach(([pergunta, arquivo, legenda, descricao])=>{
      const fig = document.createElement("figure"), botao = document.createElement("button"),
            img = document.createElement("img"), texto = document.createElement("figcaption");
      fig.className = "figura";
      img.src = "img/fig/" + arquivo + ".jpg"; img.alt = descricao; img.loading = "lazy";
      botao.type = "button"; botao.title = "Ampliar figura";
      botao.onclick = ()=>{ const g = zoom.querySelector("img"); g.src = img.src; g.alt = descricao; zoom.showModal(); };
      texto.textContent = legenda + " · toque para ampliar";
      botao.append(img); fig.append(botao, texto);
      cartoes[pergunta-1]?.after(fig);
    });
  };
})();
