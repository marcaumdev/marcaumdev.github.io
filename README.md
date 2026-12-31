<div align="center">
  <a href="https://marcaumdev.github.io/"><img src="./media/marcao-tag.svg" alt="MARCAUM — lettering original em grafite" width="740"></a>
  <h1>Portfólio · marcaumdev</h1>
  <p><strong>SOFTWARE / DADOS &amp; IA / ENSINO</strong></p>
  <p><a href="https://marcaumdev.github.io/"><b>EXPLORAR O MURAL ↗</b></a> &nbsp;·&nbsp; <a href="https://marcaumdev.github.io/resume.html">Currículo</a> &nbsp;·&nbsp; <a href="https://github.com/marcaumdev">Perfil</a></p>
</div>

---

<img src="./media/sobre-pt.svg" alt="Sobre mim" width="285">

Sou Marcos Vinícius Oliveira dos Santos (marcaumdev). Criei este portfólio para apresentar minha trajetória profissional com uma identidade própria: um mural que mistura código, ciência de dados, pesquisa e educação tecnológica com a energia das ruas de São Paulo.

Em vez de um catálogo de cartões, a experiência acompanha uma história de seis capítulos: sobre mim, formação, trajetória, trabalhos, pesquisa e contato. Grafite, recortes de jornal, lambe-lambe, colagem e tijolos discretos dão o ritmo visual. O foco é contar essa história sem perder a legibilidade.

<img src="./media/newsprint-mural.svg" alt="Colagem editorial original com texturas de jornal e intervenções gráficas" width="100%">

## O que você encontra

- **Três idiomas:** português, inglês e espanhol; a troca preserva a área de leitura e as seleções.
- **Dois temas:** escuro como padrão e claro opcional, com a mesma linguagem de cor.
- **Narrativa interativa:** capítulos em sequência, progresso de rolagem e linha do tempo profissional.
- **Mural em movimento:** lettering revelado por spray conforme a rolagem, movimento reversível e lata de tinta interativa em CSS 3D.
- **Três áreas de atuação:** ilustrações que mudam ao selecionar Software, Dados & IA ou Ensino.
- **Pesquisa e currículo:** projeto FREnTE, [dois trabalhos científicos publicados e dois resumos expandidos apresentados no III Congresso UniSENAI-SP](https://marcaumdev.github.io/#publicacoes) (estes últimos ainda sem publicação nos anais confirmada), ampliação de figura, currículo em página própria e download em PDF.
- **Acessibilidade:** controle de pausa das animações, preferência nativa de movimento reduzido, link para pular ao conteúdo e controles com rótulos acessíveis.

<img src="./media/trabalhos-pt.svg" alt="Meus trabalhos" width="290">

## Como foi construído

A versão publicada é um site estático em **HTML, CSS e JavaScript**, sem dependência de servidor de aplicação ou etapa de build para rodar localmente. Os elementos gráficos utilizam SVG e WebP, com fontes WOFF2 servidas pelo próprio site.

| Arquivo ou pasta | Responsabilidade |
| --- | --- |
| `index.html` | Estrutura e conteúdo dos seis capítulos |
| `app.js` | Idiomas, temas, navegação e interações |
| `mural.css` | Identidade visual, cores, layouts e responsividade |
| `historia.css` | Transições e indicadores dos capítulos |
| `zoom-v18.css` | Interface de ampliação da figura de pesquisa |
| `spray.js` | Revelação dos textos com tinta e rolagem |
| `street-3d.js` | Detalhes e interações em CSS 3D |
| `resume.html` | Currículo online |
| `media/` | Lettering, colagens, ilustrações e demais artes |
| `fonts/` | Fontes locais |

## Rodar na sua máquina

Com Git e Python 3 instalados:

```bash
git clone https://github.com/marcaumdev/marcaumdev.github.io.git
cd marcaumdev.github.io
python3 -m http.server 8000
```

Acesse [http://localhost:8000](http://localhost:8000). No Windows, se o comando `python3` não estiver disponível, use `py -m http.server 8000`.

### Publicação

O site está disponível em [marcaumdev.github.io](https://marcaumdev.github.io/) via GitHub Pages. A publicação utiliza os arquivos estáticos da raiz da branch `main`.

## Da primeira ideia ao mural

O histórico das 21 versões foi preservado no GitHub. Cada etapa representa uma mudança real na direção visual ou na implementação, até a versão pública aprovada.

| Etapa | Evolução |
| --- | --- |
| [V1–V5](https://github.com/marcaumdev/marcaumdev.github.io/commit/c2a8300613b00a3cd8c46565230a5da18b3cfa7c) | Protótipo, interações, composição, retrato e pesquisa |
| [V6–V10](https://github.com/marcaumdev/marcaumdev.github.io/commit/214a795a266282fcb133f87f74b9a9482e030ef1) | Linguagem street, spray, colagens e grafite autoral |
| [V11–V15](https://github.com/marcaumdev/marcaumdev.github.io/commit/8e1717c6711b804b658a12b8406745cfa1b6087b) | Marca MARCAUM, tijolos discretos, paleta e composição editorial |
| [V16–V18](https://github.com/marcaumdev/marcaumdev.github.io/commit/fe837966e049d09ab4a33d04703177dedb22e7f7) | História em capítulos, formação, linha do tempo, terceiro idioma |
| [V19–V21](https://github.com/marcaumdev/marcaumdev.github.io/commit/b94855c0ead40711d1ed2f33e92bc0875f1986f5) | Otimização da troca de idioma e equivalência visual entre os temas |
| [V21.1 e manutenção](https://github.com/marcaumdev/marcaumdev.github.io/commits/main/) | Título da aba, favicon autoral e curadoria do conteúdo público |

[Ver o histórico completo de commits ↗](https://github.com/marcaumdev/marcaumdev.github.io/commits/main/)

---

<img src="./media/contato-pt.svg" alt="Vamos conversar" width="285">

[Portfólio](https://marcaumdev.github.io/) · [LinkedIn](https://www.linkedin.com/in/marcaumdev/) · [GitHub](https://github.com/marcaumdev) · [ORCID](https://orcid.org/0009-0008-9151-9612) · [Currículo Lattes](https://lattes.cnpq.br/0151412369542078)

<p align="center"><sub>SP / BR &nbsp;✳&nbsp; CÓDIGO · DADOS · ENSINO &nbsp;✳&nbsp; SEMPRE APRENDENDO</sub></p>
