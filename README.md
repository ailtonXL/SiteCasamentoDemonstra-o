# Modelo de site de casamento: demonstração

Versão estática, em HTML, CSS e JavaScript puros, de um modelo de site de casamento. Foi feita para apresentação: tem capa, tour guiado em 6 etapas, tela de encerramento e dados fictícios. Não há servidor, banco de dados nem pagamento real.

**Link:** https://ailtonxl.github.io/SiteCasamentoDemonstra-o/

> O casal "Clara & Miguel", os convidados, os endereços e os valores são fictícios. O QR de Pix é uma ilustração marcada como "FICTÍCIO": não contém chave nem código Pix e não pode ser pago.

## Como apresentar

1. Abra o link acima, no computador ou no celular.
2. Na capa, clique em **Iniciar apresentação**.
3. Use **Próximo** e **Anterior** no painel inferior. Cada etapa traz uma nota explicando o recurso:
   1. **Início**: foto de capa, contagem regressiva, carrossel com 10 fotos e atalhos.
   2. **Nossa história**: página do casal com galeria própria de 8 fotos.
   3. **Lista de presentes**: adicione um ou mais itens ao carrinho (há um com valor livre).
   4. **Carrinho e pagamento**: informe um nome, escolha *Pix (fictício)* ou *Cartão de crédito (Mercado Pago)* e clique em *Continuar para o pagamento*. No Pix aparece o QR ilustrativo e o botão *Simular pagamento*; no cartão aparece o aviso de que, na versão real, o convidado seria levado ao checkout do Mercado Pago, e o botão *Simular pagamento aprovado*. Nenhum dado de cartão é pedido e nada é cobrado.
   5. **Área do convidado**: clique em *Preencher para mim* (conta fictícia `convidado_demo` / `demo123`), entre e confirme presença.
   6. **Painel do administrador**: somente leitura. Mostra estatísticas de exemplo somadas ao que foi feito nas etapas anteriores.
   7. **Concluir** abre a tela final, que destaca que todos os itens do site são personalizáveis conforme a vontade do cliente e oferece *Rever apresentação* e *Voltar à capa*.
4. **Reiniciar demo**, na faixa amarela do topo, apaga o carrinho, o login e a confirmação e volta para a capa.
5. **Ocultar nota** recolhe a explicação do tour para mostrar mais da tela.

O progresso (carrinho, login simulado e presença) fica no `localStorage` do navegador. Se o navegador bloquear o armazenamento (por exemplo, em algumas janelas privadas), a demonstração continua funcionando, mas não guarda o progresso ao recarregar.

## Rodar localmente

Os dados são carregados com `fetch`, então abra o site por um servidor, não clicando direto no arquivo:

```sh
python -m http.server 8000
```

Depois acesse http://localhost:8000/. Todos os caminhos são relativos, então o site também funciona sob um subcaminho, como acontece no GitHub Pages.

## Estrutura

| Caminho | Conteúdo |
| --- | --- |
| `index.html` | Página única com capa, as 6 etapas, a tela final e o tour |
| `css/style.css`, `css/navigation.css` | Visual do modelo original (cores, carrossel, navegação, modais) |
| `css/demo.css` | Faixa de demonstração, capa, tour, cartões e tabelas |
| `js/carousel.js` | Carrossel do modelo original |
| `js/app.js` | Rotas por âncora (`#inicio`, `#presentes`...), tour, carrinho, login e painel simulados |
| `data/presentes.json` | Presentes fictícios |
| `data/convidados.json` | Convidados, conta demo e pedidos de exemplo, todos fictícios |
| `img/monograma.svg` | Monograma genérico com iniciais fictícias (C & M) |
| `img/qr-ficticio.svg` | QR ilustrativo, sem dados, marcado como fictício |
| `img/fotos/` | Fotos de banco livre (créditos abaixo) |

## Publicação

O workflow `.github/workflows/pages.yml` roda a cada push na `main`. Ele copia só `index.html`, `css/`, `js/`, `img/` e `data/` para o artefato e publica no GitHub Pages (origem: GitHub Actions). README e workflow não são publicados.

## Música

O modelo original tocava uma faixa comercial sem licença de publicação, então ela **não foi incluída**. Para ter música, adicione uma faixa com licença que permita publicação (por exemplo, Creative Commons ou de uso livre) e um player.

## Créditos das imagens

Todas as fotos vêm do [Unsplash](https://unsplash.com) e são usadas sob a [Licença Unsplash](https://unsplash.com/license), que permite uso gratuito, inclusive comercial, com modificações e sem exigir atribuição (o crédito é dado como cortesia). A licença de cada foto foi conferida na página de origem ("Uso gratuito sob a Licença da Unsplash"), e nenhuma é Unsplash+. As 10 fotos acrescentadas aos carrosséis (`inicio-6` a `inicio-10` e `historia-4` a `historia-8`) tiveram a licença conferida em 03/12/2026. As do Início são do mesmo casamento e do mesmo casal de `inicio-3-campo.webp` (Jakob Owens), e as da Nossa história são de um único ensaio do mesmo casal (Alexander Mass), para manter a mesma luz e a mesma história. As fotos foram recortadas, redimensionadas e convertidas para `.webp`.

| Arquivo | Autor | Página de origem | Licença |
| --- | --- | --- | --- |
| `hero-mesa.webp` | Photos by Lanty | https://unsplash.com/photos/O38Id_cyV4M | Licença Unsplash |
| `inicio-1-maos.webp` | Jeremy Wong Weddings | https://unsplash.com/photos/464ps_nOflw | Licença Unsplash |
| `inicio-2-alianca.webp` | Sandy Millar | https://unsplash.com/photos/8vaQKYnawHw | Licença Unsplash |
| `inicio-3-campo.webp` | Jakob Owens | https://unsplash.com/photos/SiniLJkXhMc | Licença Unsplash |
| `inicio-4-buque.webp` | Annie Spratt | https://unsplash.com/photos/01Wa3tPoQQ8 | Licença Unsplash |
| `inicio-5-maos-dadas.webp` | aranprime | https://unsplash.com/photos/XRzUf1SGWEI | Licença Unsplash |
| `inicio-6-cerimonia.webp` | Jakob Owens | https://unsplash.com/photos/4BQPUDJxMe8 | Licença Unsplash |
| `inicio-7-altar.webp` | Jakob Owens | https://unsplash.com/photos/lR--zjgQRY0 | Licença Unsplash |
| `inicio-8-veu.webp` | Jakob Owens | https://unsplash.com/photos/mLIurLmSRAY | Licença Unsplash |
| `inicio-9-abraco.webp` | Jakob Owens | https://unsplash.com/photos/jbaF5N0uO0k | Licença Unsplash |
| `inicio-10-por-do-sol.webp` | Jakob Owens | https://unsplash.com/photos/5d4XBj7GYeo | Licença Unsplash |
| `historia-1-estrada.webp` | Jason Leung | https://unsplash.com/photos/a7qEyiN8Fpk | Licença Unsplash |
| `historia-2-caminho.webp` | Catalin Paterau | https://unsplash.com/photos/Akn2Wvyk3Z0 | Licença Unsplash |
| `historia-3-anel.webp` | Beatriz Pérez Moya | https://unsplash.com/photos/M2T1j-6Fn8w | Licença Unsplash |
| `historia-4-campo.webp` | Alexander Mass | https://unsplash.com/photos/3ATSzQC3mbc | Licença Unsplash |
| `historia-5-abraco.webp` | Alexander Mass | https://unsplash.com/photos/F9qRJtGyQus | Licença Unsplash |
| `historia-6-danca.webp` | Alexander Mass | https://unsplash.com/photos/gfViMrVoooo | Licença Unsplash |
| `historia-7-giro.webp` | Alexander Mass | https://unsplash.com/photos/NbS5VvrKxEw | Licença Unsplash |
| `historia-8-carinho.webp` | Alexander Mass | https://unsplash.com/photos/-pHWpcAlNhA | Licença Unsplash |
| `presente-lua-de-mel.webp` | Sean Oulashin | https://unsplash.com/photos/KMn4VEeEPR8 | Licença Unsplash |
| `presente-jantar.webp` | Nathan Dumlao | https://unsplash.com/photos/EdULZpOKsUE | Licença Unsplash |
| `presente-panelas.webp` | Becca Tapert | https://unsplash.com/photos/sY5RjMB1KkE | Licença Unsplash |
| `presente-cafeteira.webp` | Nathan Dumlao | https://unsplash.com/photos/xPSBoaJNs2g | Licença Unsplash |
| `presente-roupa-de-cama.webp` | Priscilla Du Preez | https://unsplash.com/photos/-R2uNyGmeM4 | Licença Unsplash |
| `presente-brinde.webp` | Kelsey Knight | https://unsplash.com/photos/udj2tD3WKsY | Licença Unsplash |
| `presente-livre.webp` | Ekaterina Shevchenko | https://unsplash.com/photos/ZLTlHeKbh04 | Licença Unsplash |

O monograma e o QR fictício foram criados para este projeto. As fontes (Cormorant Garamond, Italianno e Montserrat) são carregadas do Google Fonts, sob a SIL Open Font License.
