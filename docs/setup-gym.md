# Gym tracker (openGym)

Self-hosted [openGym](https://github.com/DuarteSantos8/openGym) on the VPS, at `gym.barooni.dev`. openGym plans routines, logs workouts and tracks body weight. It signs in with passkeys and keeps all data in one folder on the server.

The server does not pull from upstream. It runs `ghcr.io/ebarooni/opengym-api`, `opengym-web` and `opengym-mcp` with the tag `latest`, which is whatever you published last. A manual workflow in the fork [ebarooni/openGym](https://github.com/ebarooni/openGym) puts them there. By default it copies upstream's release image unchanged. When you want, it builds the images from the fork's source instead.

Follow the steps in sequence. Each step tells you **where** you do it, **what** you do, the **expected result** and **why**.

## Overview

- **Three containers.** `opengym-web` (nginx with the app and the exercise media), `opengym-api` (Node, the data in `./data`) and `opengym-mcp` (MCP over HTTPS for AI assistants, at `https://gym.barooni.dev/mcp`). The optional AI Coach is not used.
- **Own copies of the images.** The workflow `Publish container images to GHCR` in the fork has two modes. **copy** (the default) copies the image upstream published for a release, with the same digest, after checking it. **build** builds the images from a tag or commit of the fork, with a signed attestation. Either way, upstream cannot change what runs on the server, and an upstream image that is deleted or replaced later does not matter.
- **Own network.** Caddy and `opengym-web` share the network `opengym`, like Bitwarden has `bitwarden`. The api and the mcp container are on a second network, `opengym-app`, that only the web container shares. No container on `proxy` can reach the gym data.
- **No public port.** Only Caddy answers on the internet.
- **Sign-up closed after your profile.** The first profile becomes the admin. After that, new profiles need an invite code from the admin dashboard.

### How the parts connect

```mermaid
flowchart LR
    browser[Browser or phone app] -- "HTTPS gym.barooni.dev" --> caddy[Caddy]
    caddy -- "opengym network" --> web[opengym-web nginx]
    web -- "/api, opengym-app network" --> api[opengym-api]
    web -- "/mcp, opengym-app network" --> mcp[opengym-mcp]
    mcp -- "/api with the caller's token" --> api
    api --> data[(./data)]
    upstream[ghcr.io/duartesantos8] -- "copy by digest" --> fork[ebarooni/openGym workflow]
    fork -- "push" --> ghcr[ghcr.io/ebarooni]
    ghcr -- "docker compose pull" --> web
    ghcr -- "docker compose pull" --> api
    ghcr -- "docker compose pull" --> mcp
```

### Order of the steps

| Step | Where               | What                                          |
| ---- | ------------------- | --------------------------------------------- |
| 1    | DNS provider        | Point `gym.barooni.dev` to the server         |
| 2    | GitHub              | Prepare the fork (once)                       |
| 3    | GitHub              | Copy (or build) the images                    |
| 4    | VPS over SSH        | Log the server in to ghcr.io (read only)      |
| 5–6  | VPS, local terminal | Create the folder, copy files, `settings.env` |
| 7    | VPS over SSH        | Create the network and restart Caddy          |
| 8    | VPS over SSH        | Start openGym                                 |
| 9    | Local terminal, VPS | Update the Caddyfile                          |
| 10   | Browser, VPS        | Create your admin profile, then invite-only   |
| 11   | Uptime Kuma, VPS    | Monitoring and backups                        |

## Before you start

- [ ] The server runs as in [setup-server.md](setup-server.md): Docker, Caddy, the `proxy` network.
- [ ] You can log in over SSH (`ssh myserver` or `ssh holu@<SERVER_IP>`).
- [ ] The server has about 300 MB free RAM and 1 GB free storage, plus room for photos and videos of custom exercises. The api is limited to 512 MB, nginx and the mcp container to 128 MB each. They use far less (the api about 50 MB and nginx about 10 MB when idle).

## Licenses

openGym's code is under the **GNU AGPL v3.0**. It allows copying, building and publishing the images. The exercise stills and animations in the web image are **not** AGPL: they are licensed to openGym by Gym visual (see `NOTICE.md` and `catalogue/media/NOTICE.md` in the fork). A non-commercial fork may keep the unmodified 180 px media with that notice. Nobody may copy them out of openGym or reuse them elsewhere.

What that means for this setup:

- **Keep all three packages private on ghcr.io** (step 3). The server then stores the media only for its own use, and they are not given to anyone else.
- **Do not change the source** in the fork without also keeping the fork public. The AGPL asks for the source of a changed version that others use over the network. The public fork with its tags is that source.
- **Keep `LICENSE`, `NOTICE.md` and `catalogue/media/NOTICE.md`** in the fork as they are. Do not take the media out of a running instance, and do not feed them to an AI tool.

## Decisions and why

| Decision                                            | Why                                                                                                                                                                                                          |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Copy upstream's release image by default            | Nothing is rebuilt, the digest stays upstream's, and the copy takes a minute. Your registry keeps the image even if upstream deletes or moves it.                                                            |
| Build from the fork when needed                     | Upstream's images are not signed. A build ties the image to a commit you can read, with a signed attestation. Also for a fix that is not released yet, or new Alpine and Node patches.                       |
| Checks before a copy                                | The release must be published, each image's revision label must be the commit of the release tag, and the digest must match the one you give (optional).                                                     |
| Manual workflow, no schedule                        | An update reaches the server only after you have read the release.                                                                                                                                           |
| `latest` in `compose.yaml`                          | Updating is `docker compose pull`. `latest` is your own tag: it moves only when you run the workflow, never when upstream publishes. To hold a version, put the digest line from the run summary in instead. |
| Private packages and a read-only token              | The media license (above). The token can only read packages.                                                                                                                                                 |
| Own network `opengym` for Caddy and web             | No container on `proxy` can reach openGym past Caddy. Same reason as for Bitwarden ([Why a separate network](setup-bitwarden.md#why-a-separate-network)).                                                    |
| api on `opengym-app`, not internal                  | Only the web container reaches the api. The api still needs the internet to send push notifications.                                                                                                         |
| `CF_CONNECTING_IP: $$http_x_forwarded_for`          | Caddy replaces `X-Forwarded-For` with the address it sees. Without this, the api sees every visitor as Caddy, and the sign-in throttle would count all visitors as one.                                      |
| Read-only containers, no capabilities, non-root api | The upstream api image runs as root. Nothing in openGym needs that.                                                                                                                                          |
| Passkeys on `gym.barooni.dev`                       | Passkeys are bound to one host name. Changing it later makes every passkey useless, so the name is fixed before anyone signs up.                                                                             |

## Setup

### 1. Point gym.barooni.dev to the server

**Where:** DNS provider.

Add an `A` record `gym` with the server's IPv4 address, and an `AAAA` record if the other subdomains have one. Do it as in [step 1 of setup-bitwarden.md](setup-bitwarden.md#1-point-vaultexamplecom-to-the-server).

**Expected result:** `dig +short gym.barooni.dev` prints the server address.

### 2. Prepare the fork (once)

**Where:** GitHub, in [ebarooni/openGym](https://github.com/ebarooni/openGym).

1. The fork holds `.github/workflows/publish-container-images.yml` (merged in ebarooni/openGym#1 and #2). Those pull requests also deleted upstream's workflows (Tests, Publish Docker images, iOS, Pages, CLA, Weekly audit, Release check, Mirror to GitLab).
2. Check: in the **Actions** tab, only **Publish container images to GHCR** is listed.

**Why delete them:** in the fork they only fail, because they need upstream's secrets or ask for upstream's contributor agreement. "Publish Docker images" would also push `edge` images to the same package names.

To update the fork later, use **Sync fork** on the fork's main page.

**If Sync fork reports a conflict:** upstream changed a workflow that the fork deleted. Delete it again, on your computer in the fork's folder:

```bash
git pull                                  # the fork's main
git fetch https://github.com/DuarteSantos8/openGym main
git merge FETCH_HEAD                      # stops: "deleted in HEAD and modified in FETCH_HEAD"
git rm .github/workflows/<file>.yml       # each file the merge names
git commit --no-edit
git push
```

A workflow that upstream adds comes in with the sync and runs once on that push. Delete it the same way (`git rm`, commit, push).

### 3. Copy (or build) the images

**Where:** GitHub in the browser.

Everything happens on github.com. Open [the workflow](https://github.com/ebarooni/openGym/actions/workflows/publish-container-images.yml) (fork > **Actions** > **Publish container images to GHCR** in the list on the left), then **Run workflow** on the right. A form opens:

| Input        | Default       | What it does                                                                                                         |
| ------------ | ------------- | -------------------------------------------------------------------------------------------------------------------- |
| `mode`       | `copy`        | `copy`: upstream's release image as it is. `build`: build from the fork's source.                                    |
| `ref`        | empty         | Release tag such as `v1.4.5`. Empty means the latest upstream release. `build` also takes a full commit SHA.         |
| `api_digest` | empty         | copy only, optional. The upstream digest you expect for `opengym-api`. The run stops if upstream's image differs.    |
| `web_digest` | empty         | copy only, optional. The same for `opengym-web`.                                                                     |
| `mcp_digest` | empty         | copy only, optional. The same for `opengym-mcp`.                                                                     |
| `platforms`  | `linux/amd64` | build only. Keep it unless the server has an ARM CPU (`uname -m` prints `aarch64`). copy always keeps all platforms. |

**Copy (the usual way).**

1. Read the release notes of the [latest upstream release](https://github.com/DuarteSantos8/openGym/releases).
2. **Run workflow** with all defaults, then the green **Run workflow** button. To pin an older release, type its tag in `ref`.
3. When the run is green, open it and scroll to the summary. It shows which release it copied, and one `image:` line with the digest for each image. `latest` now points to these images.

**Build (when you want it).** The same form with `mode` `build`. Leave `ref` empty for the latest release, or type a tag or commit. The workflow takes the commit of upstream's tag and builds it from the fork, so no tag needs to exist in the fork. The summary shows a `gh attestation verify` command. If you want to check a built image, run it on any computer with the [GitHub CLI](https://cli.github.com):

```bash
gh attestation verify oci://ghcr.io/ebarooni/opengym-api@<API_DIGEST> --repo ebarooni/openGym
```

**Expected result:** `Verification succeeded!`. Built images are tagged `X.Y.Z-fork`, so they never replace a copy.

**Then, for both:**

4. The first run creates the packages. Make all three private: **Your profile** > **Packages** > `opengym-api` > **Package settings** > **Change visibility** > **Private**. Do the same for `opengym-web` and `opengym-mcp`.
5. Nothing to change in `deploy/opengym/compose.yaml`: it uses `latest`. Every run moves `latest` (copy and build alike), so the server gets whatever you published last.

**If the copy fails** with "says it was built from ..., but v1.4.5 is ...": the image does not match the release tag. Do not use it. Use build mode, or wait for upstream to fix the release.

### 4. Log the server in to ghcr.io (read only)

**Where:** GitHub, then VPS over SSH.

The packages are private, so the server needs a token to pull them. On GitHub, create a classic token: **Settings** > **Developer settings** > **Personal access tokens** > **Tokens (classic)** > **Generate new token (classic)**. Name `opengym-pull on VPS`, an expiry of one year, and only the scope **`read:packages`**. Fine-grained tokens do not work with ghcr.io.

```bash
docker login ghcr.io -u ebarooni
# paste the token as the password
chmod 600 ~/.docker/config.json
docker pull ghcr.io/ebarooni/opengym-web:latest
```

**Expected result:** `Login Succeeded`, then the image downloads. **Why only `read:packages`:** if the server is ever compromised, the token cannot push images or touch any repository. Put the expiry date in your calendar, and save the token in your password manager.

### 5. Create the folder

**Where:** VPS over SSH.

```bash
sudo mkdir -p /opt/docker/opengym/data
sudo chown $(whoami):docker /opt/docker/opengym
chmod 750 /opt/docker/opengym
sudo chown 1000:1000 /opt/docker/opengym/data
sudo chmod 700 /opt/docker/opengym/data
```

**Why:** the api runs as UID `1000`, so it must own `data/`. That folder holds every profile, passkey, workout and upload, and the session secret.

### 6. Copy the files and create `settings.env`

**Where:** local terminal in this repository, then VPS over SSH.

```bash
scp deploy/opengym/compose.yaml deploy/opengym/settings.env.example myserver:/opt/docker/opengym/
# or typed out:
scp deploy/opengym/compose.yaml deploy/opengym/settings.env.example holu@<SERVER_IP>:/opt/docker/opengym/
```

```bash
cd /opt/docker/opengym
cp settings.env.example settings.env
chmod 600 settings.env
chmod 640 compose.yaml
rm settings.env.example
```

Nothing in `settings.env` needs editing now, and openGym needs no mail server. Push notifications work out of the box: the keys are generated on the first start and saved in `data/vapid.json`. `VAPID_SUBJECT` (commented out) is only the contact the push services see; without it they see `https://gym.barooni.dev`.

**Expected result:** `grep -E '^(RP_ID|ORIGIN)=' settings.env` prints the two `gym.barooni.dev` lines. See [file-permissions.md](file-permissions.md).

### 7. Create the network and restart Caddy

**Where:** local terminal, then VPS over SSH.

```bash
scp deploy/caddy/compose.yaml myserver:/opt/docker/caddy/compose.yaml
```

```bash
docker network create opengym
cd /opt/docker/caddy && docker compose up -d
docker inspect caddy --format '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}'
```

**Expected result:** the last command lists `bitwarden opengym passbolt proxy`. Docker recreates Caddy, so the sites are away for a second or two.

### 8. Start openGym

**Where:** VPS over SSH.

```bash
cd /opt/docker/opengym
docker compose config --quiet
docker compose up -d
docker compose ps
docker compose logs api | grep rpID
```

**Expected result:** all three containers (`opengym-api`, `opengym-web`, `opengym-mcp`) show `Up` and, after about 30 seconds, `healthy`. The log shows `rpID=gym.barooni.dev, origin=https://gym.barooni.dev`. `ls data` (with `sudo`) shows `secret` and `vapid.json`. `sudo ss -tlpn | grep -E '3000|3100|8080'` prints nothing, because no port is published.

### 9. Update the Caddyfile

**Where:** local terminal, then VPS over SSH.

The repository's `deploy/caddy/Caddyfile` has a `gym.barooni.dev` block next to all other sites. Compare it with the server's file first, so that no block that exists only on the server gets lost:

```bash
ssh myserver cat /opt/docker/caddy/Caddyfile | diff - deploy/caddy/Caddyfile
ssh myserver cp /opt/docker/caddy/Caddyfile /opt/docker/caddy/Caddyfile.bak
scp deploy/caddy/Caddyfile myserver:/opt/docker/caddy/Caddyfile
```

The `diff` must show only the `gym.barooni.dev` lines as new. If it shows a block that the repository does not have, add that block to `deploy/caddy/Caddyfile` first.

```bash
cd /opt/docker/caddy
docker compose exec caddy caddy validate --config /etc/caddy/Caddyfile
docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile
curl -s https://gym.barooni.dev/api/health
```

**Expected result:** `Valid configuration`, then `{"ok":true,"users":0,"writable":true}`. Caddy gets the certificate on the first request, so the first `curl` can take a few seconds.

### 10. Create your admin profile and make the site invite-only

**Where:** browser, then VPS over SSH.

How openGym decides who gets in (from `docs/SELF_HOSTING.md`, section 4, in the fork):

- **Open sign-up by default.** Anyone who reaches the address can create a profile.
- **`FIRST_USER_ADMIN=1`** (already set in `settings.env`) makes the **first profile on an empty instance the admin and the owner**. The owner is the one admin the others cannot act on: only the owner adds or removes admins. "First" is checked when the profile is created. It never promotes anyone later.
- **`INVITE_ONLY=1`** lets new profiles in only with an invite code from the admin dashboard. It also blocks the very first profile. So the order matters: **create your profile first, then switch invite-only on.** With invite-only on and no profile yet, nobody could ever create the first code.
- **Passkey or password.** Out of the box, creating a profile and signing in use **passkeys only**. **`PASSWORD_LOGIN=1`** adds a name-and-password sign-in: **Create new profile** can then use a password instead of a passkey, and **Settings** > **Account** gets a **Password** row for adding one to an existing profile. Invite-only applies to password sign-up the same way. There is no e-mail and no reset mail. A forgotten password is reset with a one-time code from the admin dashboard, but **admin profiles cannot be reset that way**, so keep at least one passkey on your own profile and treat a password as the extra way in. To use it, uncomment `PASSWORD_LOGIN=1` in `settings.env` before step 1 below, or later, followed by `docker compose up -d`.
- **`ALLOW_GUEST=0`** removes **Continue without account**. Guest mode keeps data only in the browser, but on a private instance it is a door you do not need.

Do the steps below right after setup step 9. Until you finish step 3 below, anyone who finds the address can create a profile and, if they are first, become the admin.

1. Open `https://gym.barooni.dev`, choose to create a profile, enter your name and create a passkey when the browser asks. (With `PASSWORD_LOGIN=1` you can choose a password here instead, but create a passkey for this admin profile as well, see above.)
2. Check that you are the admin: **Settings** > **Account** shows **Admin dashboard**. Copy your **Account ID** from the same page into your password manager.
3. On the server, switch invite-only on and guests off:

   ```bash
   cd /opt/docker/opengym
   sed -i 's/^# INVITE_ONLY=1/INVITE_ONLY=1/; s/^# ALLOW_GUEST=0/ALLOW_GUEST=0/' settings.env
   sed -i 's/^FIRST_USER_ADMIN=1/FIRST_USER_ADMIN=0/' settings.env
   grep -E 'INVITE_ONLY|ALLOW_GUEST|FIRST_USER_ADMIN' settings.env
   docker compose up -d
   ```

   Use `docker compose up -d`, not `docker compose restart`: `restart` keeps the old settings.

4. Reload the site in a private window. The sign-in screen no longer offers **Continue without account**, and creating a profile asks for an invite code. Your own profile still signs in as before.
5. Add a second passkey (for example on your phone) or create recovery codes in the admin dashboard and save them in your password manager, so that one lost device does not lock you out.

**Expected result:** the `grep` prints `FIRST_USER_ADMIN=0`, `INVITE_ONLY=1` and `ALLOW_GUEST=0`.

**Why `FIRST_USER_ADMIN=0` afterwards:** it changes nothing while your profile exists. But if every profile were ever deleted, the instance would count as empty again, and the next person to sign up would become admin. Your admin and owner flags are stored with your profile in `data/db.json`, so they stay.

**Let someone else in:** **Settings** > **Account** > **Admin dashboard** > invite codes > create a code, and send it to them. Each code works once. They enter it when they create their profile.

**No Admin dashboard after step 1?** Someone else created the first profile, or `FIRST_USER_ADMIN` was not set. Copy your **Account ID**, add `ADMIN_UIDS=<that id>` to `settings.env`, run `docker compose up -d`, and reload. If a stranger got in first, delete their profile in the dashboard.

**Phone app.** The openGym app can connect to `https://gym.barooni.dev`: in a signed-in browser tab, **Settings** > **Account** > **Pair the mobile app**, then enter the code in the app.

### 11. Monitoring and backups

**Monitoring.** openGym is not on `proxy`, so Uptime Kuma checks it through Caddy, like the vault. Add one monitor:

| Monitor type | URL                                  | Why                                                  |
| ------------ | ------------------------------------ | ---------------------------------------------------- |
| HTTP(s)      | `https://gym.barooni.dev/api/health` | Web, api and data folder work, through Caddy and TLS |

Set **Accepted status codes** to `200` and, under **Keyword**, `"writable":true`, so a full or read-only data folder also raises an alert.

**Backups.** Set up the nightly archive in [Backups](#backups).

## AI assistants (MCP)

The `opengym-mcp` container serves openGym's MCP tools at `https://gym.barooni.dev/mcp`, so Claude, ChatGPT or Gemini (web and phone) and tools such as Claude Code can read your training and, if you allow it, log workouts and change routines. It is on by default in this stack (`MCP=on` in `settings.env`). The details are in `docs/MCP_REMOTE.md` in the fork.

- **No new route.** The web container forwards `/mcp` to `opengym-mcp`, so Caddy needs nothing extra.
- **No data, no secret.** The container does not mount `./data`. Every request carries a scoped token (`ogt_...`), and the container reads and writes only through the api with that token. A token sees only the categories you ticked. Revoke it in **Settings** and it stops at once.

**Connect Claude, ChatGPT or Gemini (sign in with openGym).** In openGym: **Settings** > **Use your subscription**. It shows the address, a QR code and a link to each app's connector page. In the assistant, add a custom connector with the address `https://gym.barooni.dev/mcp`. The assistant sends you to openGym to sign in and choose what it may see and change. It then appears under **Settings** > **API tokens** as "Claude (connector)" (or the other app's name).

**Connect a client by token, for example Claude Code.** In openGym: **Settings** > **Integrations** > **API tokens** > **New token**. Tick what it may see, and **Change directly** only where it should write. Copy the token (shown once), then:

```bash
claude mcp add --transport http opengym https://gym.barooni.dev/mcp --header "Authorization: Bearer ogt_..."
```

**Check it:** `curl -s -o /dev/null -w '%{http_code}\n' -X POST https://gym.barooni.dev/mcp` prints `401` (the container runs and wants a token). `503` means the container is not running: `docker compose ps` and `docker compose logs mcp`.

**Turn it off:** set `MCP=off` in `settings.env`, remove the `mcp` service from `compose.yaml`, and run `docker compose up -d --remove-orphans`. `/mcp` then answers `503`.

**Known limit:** the container counts refused requests (30 a minute) per client address, but behind the web container every client has the same address. Many wrong tokens from one client can then make `/mcp` answer `429` for everyone for a minute. Valid tokens have their own limits in the api.

## Updates

`latest` follows whatever the workflow published last. It never moves by itself: not when upstream releases, and not when the server pulls.

1. Read the [upstream release notes](https://github.com/DuarteSantos8/openGym/releases) and, for a bigger step, the changes since your version.
2. Run the workflow (step 3) with the defaults. It copies the new release and moves `latest`.
3. Make a backup (below), then on the server:

   ```bash
   cd /opt/docker/opengym && docker compose pull && docker compose up -d
   docker compose ps
   docker image prune -f
   ```

4. Open the site, sign in, and check that a workout from before the update is still there.

**Rollback:** run the workflow again with the old tag in `ref` (for example `v1.4.4`). That moves `latest` back. Then `docker compose pull && docker compose up -d` on the server. If the new version changed the data, also restore the backup from step 3. For a quicker rollback without the workflow, replace `:latest` in `compose.yaml` on the server with the `image:` line of the old run (tag and digest) and run `docker compose up -d`.

**Hold a version:** put the three `image:` lines with digests from a run summary into `compose.yaml`. The server then keeps exactly those images, whatever `latest` does, until you change the lines back.

A copied image has the Alpine and Node fixes from the day upstream built it. If a security fix for Alpine, Node or nginx comes out between openGym releases, run the workflow in build mode with the same tag. It builds new images from the same source, with current base images, and moves `latest` to them.

## Backups

Everything is in `/opt/docker/opengym/data`: profiles, passkeys, workout history, uploads of custom exercises and the secret that encrypts webhook secrets. A backup is that folder plus `settings.env`.

### Manual backup

```bash
cd /opt/docker/opengym
sudo tar czf ~/opengym-$(date +%F).tar.gz data settings.env
sudo chown $(whoami) ~/opengym-$(date +%F).tar.gz
chmod 600 ~/opengym-$(date +%F).tar.gz
ls -lh ~/opengym-$(date +%F).tar.gz
```

The api writes each file to a temporary name first and then renames it, so an archive of the running instance is consistent per file. Copy the archive off the server, then delete it on the server. It holds the session secret: whoever has it can forge sign-ins on this instance.

### Nightly backup

Create `/opt/docker/opengym/backup.sh`:

```bash
#!/usr/bin/env bash
# Nightly openGym archive. Keeps the last 14.
set -euo pipefail
umask 077
target=/opt/docker/opengym/backups
file="$target/opengym-$(date +%F).tar.gz"
mkdir -p "$target"
# Write to a temporary file first, so a failed run never replaces a good archive.
tar czf "$file.tmp" -C /opt/docker/opengym data settings.env
mv "$file.tmp" "$file"
find "$target" -name 'opengym-*.tar.gz' -mtime +14 -delete
```

`data/` belongs to UID `1000`, so the script runs as root:

```bash
sudo chown root:root /opt/docker/opengym/backup.sh
sudo chmod 700 /opt/docker/opengym/backup.sh
sudo crontab -e
# add this line: every night at 03:45
45 3 * * * /opt/docker/opengym/backup.sh
```

Run it once by hand: `sudo /opt/docker/opengym/backup.sh && sudo ls -lh /opt/docker/opengym/backups`. **Expected result:** one archive that is not empty, and no error. Copy the archives off the server with your other backups.

### Restore

```bash
cd /opt/docker/opengym
docker compose down
sudo mv data data.old
sudo tar xzf <ARCHIVE> data
sudo chown -R 1000:1000 data
docker compose up -d
```

On a new server, do setup steps 4 to 9 with the old `settings.env`, then restore. Keep the host name `gym.barooni.dev`, or the passkeys stop working.

## Troubleshooting

**`docker compose pull` says `denied` or `unauthorized`.** The server is not logged in, or the token expired or lacks `read:packages`. Do step 4 again.

**`https://gym.barooni.dev` gives 502.** `opengym-web` is not running, or it is not on `opengym`. `docker network inspect opengym | grep -E 'caddy|opengym-web'` must print two lines.

**`/api/...` gives 502, the page itself loads.** The api is not running or not healthy: `docker compose ps` and `docker compose logs api`. A `permission denied` on `/data` means step 5 was skipped: `sudo chown -R 1000:1000 /opt/docker/opengym/data`.

**The passkey prompt does not appear.** The address in the browser must be exactly `https://gym.barooni.dev`, the same as `RP_ID` and `ORIGIN` in `settings.env`. See "Passkeys fail even though RP_ID looks right" in the fork's `docs/SELF_HOSTING.md`.

**The phone app cannot pair.** Caddy must pass CORS through untouched. Run this check:

```bash
curl -si -X OPTIONS https://gym.barooni.dev/api/pair/redeem \
  -H 'Origin: https://localhost' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type'
```

It must answer `204` with exactly one `access-control-allow-origin: https://localhost` line. Do not add CORS headers or forward auth to the `gym.barooni.dev` block.

**The activity log shows `172.x.x.x` for every sign-in.** Those are IPv6 visitors: the `opengym` network has IPv4 only, and Docker hands IPv6 visitors to Caddy with the gateway address. It is the same issue and fix as for Umami ([setup-analytics.md, Troubleshooting](setup-analytics.md#troubleshooting)). Recreate `opengym` with `--ipv6` too if you change `proxy`.

## Hardening checklist

- [ ] All three packages on ghcr.io are private, and the server's token has only `read:packages`.
- [ ] `compose.yaml` on the server uses `ghcr.io/ebarooni/...` images (`latest` or a pinned digest), never `ghcr.io/duartesantos8/...`.
- [ ] Sign-up is closed (`INVITE_ONLY=1`, `ALLOW_GUEST=0`, `FIRST_USER_ADMIN=0`), and your profile shows **Admin dashboard**.
- [ ] Your profile has a second passkey or saved recovery codes.
- [ ] `docker network inspect opengym` lists only `caddy` and `opengym-web`. `docker network inspect proxy` does not list an openGym container.
- [ ] `sudo ss -tlpn` shows no port 3000, 3100 or 8080.
- [ ] `settings.env` has mode `600`, and `data/` mode `700`.
- [ ] Nightly archives exist and are copied off the server.
- [ ] Uptime Kuma checks `https://gym.barooni.dev/api/health`.
