// No Godot calls here. Fetch decompresses Content-Encoding in the browser.
// Transfer verified buffers without cloning. Defer mounting to still screens.
self.onmessage = async ({data: {key, url, size, digest}}) => {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 30000);
    try {
        const response = await fetch(url, {signal: abort.signal, priority: 'low'});
        if (!response.ok) throw Error(response.status);
        if (!digest) {
            const blob = await response.blob();
            if (!blob.size || blob.type.includes('text/html')) throw Error('Missing media');
            postMessage({key, blob});
            return;
        }
        const buffer = await response.arrayBuffer();
        if (buffer.byteLength !== size) throw Error('Truncated pack');
        const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer));
        if (Array.from(hash, n => n.toString(16).padStart(2, '0')).join('') !== digest)
            throw Error('Wrong pack');
        postMessage({key, buffer}, [buffer]);
    } catch (e) {
        postMessage({key, error: String(e)});
    } finally {
        clearTimeout(timer);
    }
};
