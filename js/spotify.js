(() => {
    const clientId = 'b57e7f97df8b4eaaa46af7e4a546e644';
    const album = 'spotify:album:4YPRYuXGtOifYWtX7a6RHH';
    const redirectUri = location.origin + location.pathname;
    const connect = document.querySelector('#spotify-connect');
    const play = document.querySelector('#spotify-play');
    const previous = document.querySelector('#spotify-previous');
    const next = document.querySelector('#spotify-next');
    const volume = document.querySelector('#spotify-volume');
    const message = document.querySelector('#spotify-message');
    let player;
    let deviceId;
    let refreshing;

    function base64url(bytes) {
        return btoa(String.fromCharCode(...new Uint8Array(bytes)))
            .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    async function authorize() {
        if (location.protocol !== 'https:' && location.hostname !== '127.0.0.1') {
            throw new Error('Abre el planner en GitHub Pages o desde una dirección registrada con 127.0.0.1.');
        }
        const verifier = base64url(crypto.getRandomValues(new Uint8Array(48)));
        const state = base64url(crypto.getRandomValues(new Uint8Array(24)));
        const challenge = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
        sessionStorage.setItem('spotify-login', JSON.stringify({ verifier, state }));
        const query = new URLSearchParams({
            client_id: clientId, response_type: 'code', redirect_uri: redirectUri,
            scope: 'streaming user-read-email user-read-private user-modify-playback-state',
            code_challenge_method: 'S256', code_challenge: base64url(challenge), state
        });
        location.assign(`https://accounts.spotify.com/authorize?${query}`);
    }

    async function exchange(params) {
        const response = await fetch('https://accounts.spotify.com/api/token', {
            method: 'POST', body: new URLSearchParams({ client_id: clientId, ...params })
        });
        if (!response.ok) throw new Error('No se pudo renovar la sesión. Vuelve a conectar Spotify.');
        const data = await response.json();
        sessionStorage.setItem('spotify-session', JSON.stringify({
            access: data.access_token, refresh: data.refresh_token || params.refresh_token,
            expires: Date.now() + data.expires_in * 1000
        }));
        return data.access_token;
    }

    async function accessToken() {
        const session = JSON.parse(sessionStorage.getItem('spotify-session'));
        if (!session) throw new Error('Conecta Spotify para reproducir.');
        if (session.expires > Date.now() + 60000) return session.access;
        if (!refreshing) {
            refreshing = exchange({ grant_type: 'refresh_token', refresh_token: session.refresh })
                .finally(() => { refreshing = null; });
        }
        return refreshing;
    }

    function report(error) {
        message.textContent = error.message;
    }

    function enableControls(enabled) {
        play.disabled = volume.disabled = !enabled;
        if (!enabled) previous.disabled = next.disabled = true;
    }

    function loadPlayer() {
        message.textContent = 'Preparando el reproductor…';
        window.onSpotifyWebPlaybackSDKReady = async () => {
            player = new Spotify.Player({
                name: 'Mi Planner Digital', volume: Number(volume.value) / 100,
                getOAuthToken: callback => accessToken().then(callback).catch(report)
            });
            player.addListener('ready', ({ device_id }) => {
                deviceId = device_id;
                enableControls(true);
                connect.textContent = 'Desconectar Spotify';
                message.textContent = 'Listo para reproducir.';
            });
            player.addListener('not_ready', () => {
                deviceId = null;
                enableControls(false);
                message.textContent = 'El reproductor está desconectado.';
            });
            for (const event of ['initialization_error', 'authentication_error', 'account_error', 'playback_error']) {
                player.addListener(event, report);
            }
            player.addListener('player_state_changed', state => {
                const inAlbum = state?.context?.uri === album;
                const playing = inAlbum && !state.paused;
                previous.disabled = !deviceId || !inAlbum || !!state.disallows?.skipping_prev;
                next.disabled = !deviceId || !inAlbum || !!state.disallows?.skipping_next;
                play.textContent = playing ? '❚❚' : '▶';
                play.setAttribute('aria-label', playing ? 'Pausar' : 'Reproducir');
            });
            try {
                if (!await player.connect()) throw new Error('No se pudo conectar el reproductor.');
            } catch (error) { report(error); }
        };
        const script = document.createElement('script');
        script.src = 'https://sdk.scdn.co/spotify-player.js';
        script.onerror = () => report(new Error('No se pudo cargar el reproductor de Spotify.'));
        document.head.append(script);
    }

    connect.addEventListener('click', async () => {
        try {
            if (sessionStorage.getItem('spotify-session')) {
                player?.disconnect();
                sessionStorage.removeItem('spotify-session');
                location.reload();
            } else {
                await authorize();
            }
        } catch (error) { report(error); }
    });

    play.addEventListener('click', async () => {
        play.disabled = true;
        try {
            await player.activateElement();
            const state = await player.getCurrentState();
            if (state?.context?.uri === album && !state.paused) {
                await player.pause();
            } else if (state?.context?.uri === album && state.position < state.duration) {
                await player.resume();
            } else {
                const response = await fetch(`https://api.spotify.com/v1/me/player/play?device_id=${encodeURIComponent(deviceId)}`, {
                    method: 'PUT',
                    headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify({ context_uri: album })
                });
                if (!response.ok) throw new Error(`Spotify no pudo iniciar el álbum (${response.status}).`);
            }
            message.textContent = '';
        } catch (error) { report(error); }
        finally { play.disabled = !deviceId; }
    });
    previous.addEventListener('click', () => player.previousTrack().catch(report));
    next.addEventListener('click', () => player.nextTrack().catch(report));
    volume.addEventListener('input', () => player.setVolume(Number(volume.value) / 100).catch(report));

    async function initialize() {
        const url = new URL(location.href);
        if (url.searchParams.has('code') || url.searchParams.has('error')) {
            const params = new URLSearchParams(url.search);
            for (const key of ['code', 'state', 'error']) url.searchParams.delete(key);
            history.replaceState(null, '', url);
            const login = JSON.parse(sessionStorage.getItem('spotify-login'));
            sessionStorage.removeItem('spotify-login');
            if (!login || params.get('state') !== login.state) throw new Error('Conecta Spotify de nuevo para validar la sesión.');
            if (params.has('error')) throw new Error('No se autorizó la conexión con Spotify.');
            await exchange({ grant_type: 'authorization_code', code: params.get('code'),
                redirect_uri: redirectUri, code_verifier: login.verifier });
        }
        if (sessionStorage.getItem('spotify-session')) {
            connect.textContent = 'Desconectar Spotify';
            loadPlayer();
        }
    }
    initialize().catch(report);
})();
