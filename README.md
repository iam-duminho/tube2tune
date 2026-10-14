# Tube2Tune

A YouTube to MP3 / MP4 converter built with Next.js 16 (App Router, Tailwind CSS v4).

- MP3: 192 kbps, videos up to 150 minutes
- MP4: up to 720p, videos up to 30 minutes

## Run with Docker (recommended)

Everything (the Next.js server, `yt-dlp`, and `ffmpeg`) runs in a single container.

**Requirements:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine with the Compose plugin).

```bash
# Build the image and start the container in the background
docker compose up -d --build
```

Open http://localhost:3000.

Common commands:

```bash
docker compose logs -f          # follow logs
docker compose ps               # status (includes health check)
docker compose down             # stop and remove the container
docker compose build --no-cache # rebuild from scratch, e.g. to pull the newest yt-dlp
```

### Configuration

Set these in your shell or in a `.env` file next to `docker-compose.yml`:

| Variable        | Default  | Description                                                     |
| --------------- | -------- | --------------------------------------------------------------- |
| `PORT`          | `3000`   | Host port the app is published on                               |
| `YTDLP_VERSION` | `latest` | yt-dlp release tag to bake into the image, e.g. `2026.08.19`    |

Example: `PORT=8080 docker compose up -d --build` serves the app on http://localhost:8080.

### Updating yt-dlp

YouTube changes often, and an outdated yt-dlp is the most common reason conversions start failing. Rebuild the image to get the latest release:

```bash
docker compose build --no-cache && docker compose up -d
```

## Run locally (without Docker)

**Requirements:** Node.js 20.9+ (24 recommended).

```bash
npm install            # also installs ffmpeg via the ffmpeg-static package
npm run setup:ytdlp    # downloads the macOS yt-dlp binary into bin/
npm run dev
```

Open http://localhost:3000.

On Linux or Windows, install `yt-dlp` yourself (see the [yt-dlp releases](https://github.com/yt-dlp/yt-dlp/releases)) and make sure it is on your `PATH`.

### Binary resolution

The server looks for each tool in this order:

1. `YTDLP_PATH` / `FFMPEG_PATH` environment variables (e.g. in `.env.local`)
2. `bin/yt-dlp` and `node_modules/ffmpeg-static/ffmpeg`
3. `yt-dlp` / `ffmpeg` on your `PATH`

## How it works

- `GET /api/info?url=&format=` returns the video's title, channel, duration, and thumbnail, and enforces the length limits.
- `GET /api/download?url=&format=` streams the file:
  - **MP3**: `yt-dlp` pipes the best audio into `ffmpeg`, which encodes it at 192 kbps.
  - **MP4**: `yt-dlp` picks the best H.264 video (≤720p) and audio streams, and `ffmpeg` muxes them into a fragmented MP4.
- Nothing is written to disk, and the processes are killed if the client disconnects.

## Deployment

Use a host that can run native binaries and long-lived requests, such as a VPS, Fly.io, Railway, or any Docker host. Serverless platforms such as Vercel usually aren't suitable.

Only download content you have the right to download, and keep YouTube's Terms of Service in mind.
