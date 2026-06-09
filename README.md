<div align="center">
  <img src="landing/public/quizzle-title.png" alt="Quizzle Logo" width="400"/>
  
  **En gratis, åpen kildekode-quizplattform for skoler**
  
  *Self-hosted • Personvernvennlig • Ingen månedlige kostnader*
  
  [![GitHub stars](https://img.shields.io/github/stars/gnmyt/Quizzle?style=for-the-badge)](https://github.com/gnmyt/Quizzle/stargazers)
  [![GitHub license](https://img.shields.io/github/license/gnmyt/Quizzle?style=for-the-badge)](https://github.com/gnmyt/Quizzle/blob/main/LICENSE)
  [![Docker Pulls](https://img.shields.io/docker/pulls/germannewsmaker/quizzle?style=for-the-badge)](https://hub.docker.com/r/germannewsmaker/quizzle)
  
  > *Dette er en norsk oversettelse av den originale README-en.*
  
</div>

---

## Hva er Quizzle?

Quizzle er en self-hosted quizplattform for undervisning og læring.
Du kan kjøre live-quizer i klasserommet eller tilgjengeliggjøre øvingsquizer for forberedelse.

- **Live-quizer** - Elever blir med via QR-kode, uten konto
- **Øvingsquizer** - For selvstendig forberedelse
- **Self-hosted** - Kjører på din egen server, dataene forblir hos deg
- **Gratis** - Åpen kildekode uten abonnementsmodell
- **Mobilvenlig** - Fungerer på smarttelefon, nettbrett og desktop

## Hurtigstart med Docker

```bash
# Opprett docker-compose.yml
version: '3.8'
services:
  quizzle:
    image: germannewsmaker/quizzle:latest
    ports:
      - "6412:6412"
    volumes:
      - ./data:/quizzle/data
    environment:
      - TZ=Europe/Oslo
    restart: unless-stopped

# Start
docker-compose up -d
```

## Utvikling

```bash
# Klon repositoriet
git clone https://github.com/gnmyt/Quizzle.git
cd Quizzle

# Start backend
yarn install
yarn run dev

# Frontend (nytt terminalvindu)
cd webui
yarn install  
yarn run dev
```

## Bidra

Bidrag er velkomne!

- **Rapporter feil** - [Opprett en issue](https://github.com/gnmyt/Quizzle/issues)
- **Foreslå funksjoner** - Send inn ideer
- **Bidra med kode** - Åpne en pull request

## Lisens

Dette prosjektet er lisensiert under [MIT-lisensen](LICENSE).
