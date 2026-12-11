# Guardião antigolpe — prova de conceito

> PROVA DE CONCEITO. Todos os dados são fictícios. Não use para pagamentos reais.

Assistente que confere boleto, ligação, link, videochamada e pedidos de dinheiro antes de você pagar ou responder. Feito para qualquer pessoa, começando por quem tem menos prática no celular.

**Autora:** Edicleyde ([@EdicleydeNasc](https://github.com/EdicleydeNasc))

**Ver funcionando:** link público em breve (Vercel).

## O que tem dentro
- **Conferir algo:** mostre um print, fale ou digite. Exemplos prontos: boleto da escola (comparado ao boleto de confiança), videochamada falsa com IA, link com letra de outro alfabeto, falso INSS, falso advogado. O veredito vem em cores: vermelho (pare), amarelo (confira) ou verde ("não achamos sinais de golpe", que nunca é uma ordem de pagar).
- **Minhas conferências:** 3 seções. Tudo que conferi, ✋ Golpes parados e ⭐ Boletos de confiança. (A seção 🚩 Denúncias está desligada nesta versão: veja `lib/recursos.ts`.) O botão "Ver com exemplos fictícios" preenche a tela para a demonstração.
- **Painel da instituição:** o que uma cooperativa ou fintech economiza ao oferecer o Guardião, com premissas que você pode mudar.

## Como rodar no seu computador (passo a passo para leigos)
1. Instale o **Node.js 20 ou mais novo** em https://nodejs.org (botão LTS).
2. Abra o terminal na pasta `guardiao` (no VS Code: menu Terminal > Novo terminal).
3. Digite `npm install` e espere terminar. Isso baixa as bibliotecas.
4. Digite `npm run dev`.
5. Abra http://localhost:3000 no navegador.

## Como testar a parte principal
`node --experimental-strip-types tests/boleto.test.ts` deve mostrar 16 testes OK, e `node --experimental-strip-types tests/regras.test.ts` deve mostrar 20 testes OK.

## Como publicar na Vercel (grátis)
1. Crie um repositório no GitHub e envie a pasta `guardiao` (sem `node_modules`).
2. Em https://vercel.com, clique em "Add New > Project", escolha o repositório e clique em "Deploy". Não precisa mudar nenhuma configuração.

## Como gerar um site estático (para hospedar em qualquer lugar)
`EXPORT_ESTATICO=1 npx next build` gera a pasta `out/`, que pode ir para qualquer hospedagem de arquivos.

## Privacidade
Sem login, sem servidor, sem banco de dados. Tudo fica no navegador (`localStorage`). Telefones e sites são guardados como "impressão digital" (HMAC-SHA256), nunca em texto. Na demo a chave fica no código, por isso é só ilustração: em produção ela fica num cofre no servidor. Impressão digital é dado pseudonimizado, não anônimo.

## Fase 2 (roadmap): como uma denúncia vai chegar à instituição
Desligado nesta versão (`DENUNCIAS_ATIVAS = false` em `lib/recursos.ts`). Para religar, troque para `true`. Na versão real, a denúncia seguirá estes passos:
1. A pessoa denuncia (🚩) e autoriza o envio. A denúncia entra como **suspeita**.
2. O código de barras vai para o banco ou a cooperativa **da própria pessoa**, sem nome nem CPF.
3. A instituição confere o beneficiário real na plataforma de cobrança da CIP.
4. Ela avisa o banco emissor, que pode baixar o boleto e bloquear a conta do golpista. Se o pagamento foi por QR Code Pix, também há o MED.
5. Confirmada, a impressão digital (HMAC) entra na base compartilhada. O próximo que receber o mesmo boleto vê **Pare**.
6. Quem denunciou ganha pontos.

Detalhes e fontes: `ARQUITETURA-DE-DADOS-E-APIS.md` e `REQUISITOS-E-ORIGEM.md`, na pasta de documentos.
