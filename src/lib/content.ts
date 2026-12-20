// 記事の本文（microCMS の HTML）を、「コード」と「それ以外」に切り分ける
// コードの部分だけを、色分けする部品 <Code> に渡すため

export type ContentPart =
	| { type: "html"; html: string } // そのまま出力する HTML
	| { type: "code"; code: string; lang: string }; // 色分けするコードと、その言語

// HTML の中では < などが &lt; のように書かれているので、元の文字に戻す
// &amp; は最後に戻す（先に戻すと、&amp;lt; が < になってしまう）
function decodeHtml(text: string): string {
	return text
		.replaceAll("&lt;", "<")
		.replaceAll("&gt;", ">")
		.replaceAll("&quot;", '"')
		.replaceAll("&#39;", "'")
		.replaceAll("&nbsp;", " ")
		.replaceAll("&amp;", "&");
}

export function splitContent(content: string): ContentPart[] {
	const parts: ContentPart[] = [];
	let last = 0; // どこまで切り分けたか
	// <pre><code class="language-css">…</code></pre> を順番に探す
	for (const match of content.matchAll(/<pre[^>]*><code([^>]*)>([\s\S]*?)<\/code><\/pre>/g)) {
		parts.push({ type: "html", html: content.slice(last, match.index) });
		const lang = match[1].match(/language-([\w+#-]+)/)?.[1] ?? "plaintext"; // 言語の指定がなければ色分けしない
		parts.push({ type: "code", code: decodeHtml(match[2]), lang });
		last = match.index + match[0].length;
	}
	parts.push({ type: "html", html: content.slice(last) });
	return parts;
}
