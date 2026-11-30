# YEA+ Call Blocker — site

Site institucional do **YEA+ Call Blocker**, com página inicial e política de
privacidade, em inglês, espanhol e português (Brasil). É um site estático puro
(HTML + CSS + JavaScript), sem build, sem dependências e sem backend.

## Estrutura

```
site/
├── index.html                 # página inicial
├── privacy.html               # política de privacidade
├── robots.txt
├── sitemap.xml
├── assets/
│   ├── css/
│   │   ├── base.css           # tokens, reset, header, footer, botões
│   │   ├── home.css           # hero, mockup do telefone, trust strip
│   │   ├── sections.css       # simulador, recursos, temas, FAQ, download
│   │   ├── policy.css         # página da política
│   │   └── responsive.css     # breakpoints
│   ├── img/
│   │   ├── favicon.svg
│   │   └── og.png             # imagem de compartilhamento (1200×630)
│   └── js/
│       ├── lang-en.js         # textos em inglês
│       ├── lang-es.js         # textos em espanhol
│       ├── lang-pt.js         # textos em português
│       ├── i18n.js            # configuração do site + troca de idioma
│       └── main.js            # tema, menu, simulador, animações
└── downloads/                 # coloque aqui o APK assinado
```

## O que editar antes de publicar

### 1. E-mail de contato

Em `assets/js/i18n.js`, no objeto `SITE`:

```js
const SITE = {
  email: "yeapictures@gmail.com",
  apk: "downloads/yeaplus-callblocker-1.0.0.apk"
};
```

Troque `yeapictures@gmail.com` pelo e-mail real. Ele é aplicado automaticamente
no rodapé, na política e no botão de copiar e-mail.

### 2. APK

Coloque o APK assinado em `site/downloads/` com o nome definido em `SITE.apk`
(por padrão `yeaplus-callblocker-1.0.0.apk`). Se o arquivo tiver outro nome,
ajuste `SITE.apk`.

> O APK de release gerado pelo projeto em `app/android/app/build/outputs/apk/`
> é **unsigned** (`app-release-unsigned.apk`). Para distribuir, assine-o com sua
> chave (`apksigner`) ou use um build de release assinado.

### 3. Domínio

O site usa `https://yeaplus.app/` como domínio de exemplo nos metadados
`canonical`, `og:url`, `og:image`, `sitemap.xml` e `robots.txt`. Se o domínio
for outro, substitua em:

- `index.html` e `privacy.html` (canonical, og:url, og:image, twitter:image)
- `sitemap.xml`
- `robots.txt`

### 4. Textos

Cada idioma fica em um arquivo próprio em `assets/js/lang-*.js`. O HTML usa
atributos `data-i18n="chave"`; o JavaScript substitui o conteúdo pela tradução
do idioma ativo. Para mudar um texto, edite a mesma chave nos três arquivos.

- Idioma inicial: detectado pelo navegador (inglês como fallback).
- Escolha do usuário: salva em `localStorage`.
- Link direto: `?lang=en`, `?lang=es` ou `?lang=pt`.
- Tema direto: `?theme=light` ou `?theme=dark`.

## Página de privacidade

A política em `privacy.html` já inclui:

- informações coletadas e armazenamento local;
- tabela de permissões;
- seção de anúncios e terceiros (Google AdMob);
- crianças e adolescentes (16+);
- licença e termos;
- alterações da política;
- contato.

Quando o AdMob for ativado e a licença for alterada, atualize:

1. A data em `pol.updated` (nos três idiomas).
2. A seção 05 (`pol.s5.*`) com os termos da nova licença.
3. A seção 03 (`pol.s3.*`) se a forma de anúncio ou os dados coletados mudarem.
4. Os textos de FAQ sobre anúncios, se necessário.

## Publicação

Não é necessário build. Basta enviar o conteúdo de `site/` para qualquer
hospedagem estática:

- Netlify, Vercel, Cloudflare Pages (arraste a pasta ou conecte o repositório);
- hospedagem compartilhada (cPanel/FTP): envie para `public_html`;
- servidor próprio (nginx/Apache): aponte o root para a pasta do site.

Para testar localmente:

```bash
cd site
python3 -m http.server 8080
# abra http://localhost:8080
```

O site também funciona aberto diretamente via `file://`, pois as traduções e
os estilos são carregados por arquivos locais.

Para gerar capturas de tela sem animações de entrada, use `?static=1` na URL.

## Observações

- O simulador da página inicial reproduz a ordem real de decisão do app:
  lista de permissões → proteção pausada → número privado → chamador
  desconhecido → número/prefixo → listas personalizadas → permitir.
- O seletor de temas pré-visualiza as 8 paletas do app no mockup do telefone.
- O site não usa cookies, analytics ou rastreadores. As únicas requisições
  externas são as fontes do Google Fonts; se preferir zero dependências
  externas, baixe as fontes para `assets/fonts/` e ajuste o `@font-face`.
- Todos os textos de contato e links são placeholders até serem substituídos
  pelos dados reais.
