const HOST_TO_FOLDER = {
  "ohiastays.com": "root",
  "www.ohiastays.com": "root",
  "lakeway.ohiastays.com": "lakeway",
  "chelan.ohiastays.com": "chelan",
  "austin.ohiastays.com": "austin",
  "thegorge.ohiastays.com": "thegorge",
  "stay.ohiastays.com": "stay",
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const folder = HOST_TO_FOLDER[url.hostname] ?? "root";

    const rewritten = new URL(request.url);
    rewritten.pathname = `/${folder}${url.pathname}`;

    const response = await env.ASSETS.fetch(new Request(rewritten.toString(), request));

    // Assets adds a trailing slash to folder URLs (e.g. /cascade-retreat ->
    // /cascade-retreat/) with a redirect. That redirect points at the internal
    // /<folder>/... path, so strip the folder back off before it reaches the guest.
    const location = response.headers.get("Location");
    if (location && response.status >= 300 && response.status < 400) {
      const target = new URL(location, rewritten);
      const prefix = `/${folder}/`;
      if (target.pathname.startsWith(prefix)) {
        target.pathname = target.pathname.slice(prefix.length - 1);
        target.host = url.host;
        target.protocol = url.protocol;
        const headers = new Headers(response.headers);
        headers.set("Location", target.toString());
        return new Response(response.body, { status: response.status, headers });
      }
    }
    return response;
  },
};
