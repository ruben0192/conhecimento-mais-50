# Conhecimento +50

![Conhecimento +50 — pessoas reunidas em uma conversa](https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1400&q=85)


Plataforma de troca de conhecimento e conexão para pessoas com 50 anos ou mais.

## Visão

O Conhecimento +50 foi pensado para conectar experiências, saberes e oportunidades entre pessoas maduras que desejam continuar aprendendo, compartilhando e colaborando. A proposta é criar uma comunidade acolhedora e inspiradora, onde a vivência de cada pessoa vira valor para o próximo.

## O que a plataforma oferece

- Perfil com interesses, experiências e áreas de especialidade
- Compartilhamento de saberes e histórias de vida
- Busca por pessoas com afinidade ou expertise
- Conexões para mentoria, orientação e aprendizado mútuo
- Espaço para fortalecer redes pessoais, profissionais e sociais

## Público-alvo

- Pessoas acima de 50 anos
- Profissionais em transição de carreira
- Pessoas aposentadas que querem continuar ativas e conectadas
- Mentores, consultores e especialistas em vivência
- Usuários que valorizam troca de saberes e relacionamento humano

## Objetivo

Transformar a experiência em conexão, e a conexão em aprendizado contínuo. O projeto ajuda pessoas a compartilhar conhecimento prático, aprender com diferentes trajetórias e construir vínculos significativos.

## Tecnologias

- Node.js + Express no servidor local, com SQLite (better-sqlite3), bcrypt e JWT
- HTML, CSS e JavaScript em `public/`
- React + Vite em `frontend/` (em desenvolvimento)
- Java Spring Boot + PostgreSQL em `backend/` (em desenvolvimento)

## Como executar localmente

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Defina a chave do JWT (recomendado):

   ```bash
   JWT_SECRET=uma-chave-longa-e-secreta npm start
   ```

   Sem `JWT_SECRET`, o servidor gera uma chave temporária e os tokens deixam de valer ao reiniciar. A porta padrão é 3000 e pode ser alterada com `PORT`.

3. Acesse no navegador:

   ```text
   http://localhost:3000
   ```

A pasta `data/` com o banco SQLite é criada automaticamente na primeira execução e não vai para o GitHub.

Para usar a rota de interpretação do backend Java, inicie o PostgreSQL e o Spring Boot:

```bash
docker compose up -d
cd backend
mvn spring-boot:run
```

## Rotas do servidor local

| Método | Rota | Descrição |
| --- | --- | --- |
| `GET` | `/` | Página principal |
| `GET` | `/saude` | Verifica se o servidor está no ar |
| `POST` | `/cadastro` | Cadastra usuário (nome, email e senha com pelo menos 6 caracteres) |
| `POST` | `/login` | Faz login e retorna um token JWT |
| `GET` | `/perfil` | Retorna o perfil do usuário logado (envie `Authorization: Bearer <token>`) |

## Ideia central

A experiência é um ativo. O Conhecimento +50 transforma sabedoria em conexão, e conexão em aprendizado contínuo.

## Estrutura do projeto

```text
.
├── backend/            # Backend Java Spring Boot (em desenvolvimento)
├── frontend/           # Frontend em React + Vite (em desenvolvimento)
├── docs/               # Documentação e materiais do produto
├── public/             # Site servido pelo servidor local
├── scripts/            # Scripts de utilidade
├── docker-compose.yml  # PostgreSQL para o backend Java
├── package.json        # Configuração do projeto Node
├── server.js           # Entrada do servidor local
├── index.js            # Servidor Express, cadastro, login e perfil
└── README.md           # Documentação do projeto
```

## Licença

MIT — veja o arquivo [LICENSE](LICENSE).
