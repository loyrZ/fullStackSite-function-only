/*
 * Tiny "islands" runtime: hydrate specific DOM nodes with React components
 * without a build step. React / ReactDOM / htm are loaded as globals from a CDN
 * in views/layouts/layout.hbs.
 *
 * Usage in a Handlebars template:
 *   <div data-island="LikeButton" data-props="{{json likeProps}}"></div>
 */
(function () {
    "use strict";

    if (!window.React || !window.ReactDOM || !window.htm) {
        console.error("[islands] React/ReactDOM/htm not loaded");
        return;
    }

    var React = window.React;
    var ReactDOM = window.ReactDOM;
    var html = window.htm.bind(React.createElement);
    var useState = React.useState;

    function formatDate(value) {
        var d = new Date(value);
        if (isNaN(d.getTime())) return "";
        return d.toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" });
    }

    /* ----------------------------- LikeButton ----------------------------- */

    function LikeButton(props) {
        var likedState = useState(Boolean(props.liked));
        var liked = likedState[0], setLiked = likedState[1];

        var countState = useState(Number(props.count) || 0);
        var count = countState[0], setCount = countState[1];

        var busyState = useState(false);
        var busy = busyState[0], setBusy = busyState[1];

        var errState = useState("");
        var err = errState[0], setErr = errState[1];

        function toggle() {
            if (busy) return;
            setBusy(true);
            setErr("");
            fetch("/posts/like/" + props.postId, { method: "POST" })
                .then(function (resp) {
                    return resp.json().then(function (data) {
                        return { ok: resp.ok, data: data };
                    });
                })
                .then(function (res) {
                    if (!res.ok || res.data.status !== "success") {
                        setErr(res.data.message || "Could not update like");
                        return;
                    }
                    var nowLiked = Boolean(res.data.isLiked);
                    setLiked(nowLiked);
                    setCount(function (c) {
                        return Math.max(0, c + (nowLiked ? 1 : -1));
                    });
                })
                .catch(function () {
                    setErr("Network error");
                })
                .finally(function () {
                    setBusy(false);
                });
        }

        return html`
            <div class="flex items-center gap-3">
                <button
                    type="button"
                    onClick=${toggle}
                    disabled=${busy}
                    class=${"inline-flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition disabled:opacity-60 " +
                        (liked
                            ? "bg-brand text-white hover:bg-brand-dark"
                            : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100")}>
                    <i class="fa-solid fa-thumbs-up"></i>
                    <span>${liked ? "Liked" : "Like"}</span>
                </button>
                <span class="text-sm text-slate-500">${count} ${count === 1 ? "like" : "likes"}</span>
                ${err ? html`<span class="text-sm text-red-600">${err}</span>` : null}
            </div>
        `;
    }

    /* --------------------------- CommentSection -------------------------- */

    function CommentSection(props) {
        var initial = Array.isArray(props.comments) ? props.comments : [];
        var listState = useState(initial);
        var list = listState[0], setList = listState[1];

        var textState = useState("");
        var text = textState[0], setText = textState[1];

        var busyState = useState(false);
        var busy = busyState[0], setBusy = busyState[1];

        var errState = useState("");
        var err = errState[0], setErr = errState[1];

        var ordered = list.slice().sort(function (a, b) {
            return new Date(b.created_at) - new Date(a.created_at);
        });

        function submit(ev) {
            ev.preventDefault();
            var body = text.trim();
            if (!body || busy) return;
            setBusy(true);
            setErr("");
            fetch("/comments/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ postId: props.postId, text: body }),
            })
                .then(function (resp) {
                    return resp.json().then(function (data) {
                        return { ok: resp.ok, data: data };
                    });
                })
                .then(function (res) {
                    if (!res.ok || res.data.status !== "success") {
                        setErr(res.data.message || "Could not post comment");
                        return;
                    }
                    setList(function (cur) {
                        return cur.concat([{
                            id: "local-" + Date.now(),
                            text: res.data.text,
                            username: res.data.username,
                            created_at: new Date().toISOString(),
                        }]);
                    });
                    setText("");
                })
                .catch(function () {
                    setErr("Network error");
                })
                .finally(function () {
                    setBusy(false);
                });
        }

        return html`
            <div class="space-y-6">
                ${props.loggedIn
                    ? html`
                        <form onSubmit=${submit} class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                            <textarea
                                value=${text}
                                onInput=${function (e) { setText(e.target.value); }}
                                placeholder="Write your comment..."
                                rows="3"
                                class="w-full resize-y rounded-md border border-slate-300 p-3 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/30"></textarea>
                            <div class="mt-3 flex items-center gap-3">
                                <button
                                    type="submit"
                                    disabled=${busy || !text.trim()}
                                    class="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-60">
                                    ${busy ? "Posting..." : "Post comment"}
                                </button>
                                ${err ? html`<span class="text-sm text-red-600">${err}</span>` : null}
                            </div>
                        </form>`
                    : html`
                        <p class="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-sm">
                            <a href="/login" class="text-brand hover:underline">Log in</a> to leave a comment.
                        </p>`}

                <div class="space-y-3">
                    ${ordered.length === 0
                        ? html`<p class="text-sm text-slate-500">No comments yet.</p>`
                        : ordered.map(function (c) {
                            return html`
                                <div key=${c.id} class="rounded-lg border border-slate-200 bg-white p-4">
                                    <div class="flex items-baseline gap-2">
                                        <strong class="font-semibold text-slate-900">${c.username}</strong>
                                        <span class="text-xs text-slate-500">${formatDate(c.created_at)}</span>
                                    </div>
                                    <div class="mt-1 text-sm leading-relaxed text-slate-700">${c.text}</div>
                                </div>`;
                        })}
                </div>
            </div>
        `;
    }

    /* ------------------------------ mount ------------------------------- */

    var REGISTRY = {
        LikeButton: LikeButton,
        CommentSection: CommentSection,
    };

    function hydrate() {
        var nodes = document.querySelectorAll("[data-island]");
        nodes.forEach(function (el) {
            var name = el.getAttribute("data-island");
            var Component = REGISTRY[name];
            if (!Component) {
                console.warn("[islands] unknown island:", name);
                return;
            }
            var props = {};
            var raw = el.getAttribute("data-props");
            if (raw) {
                try {
                    props = JSON.parse(raw);
                } catch (e) {
                    console.error("[islands] bad data-props for", name, e);
                }
            }
            ReactDOM.createRoot(el).render(React.createElement(Component, props));
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", hydrate);
    } else {
        hydrate();
    }
})();
