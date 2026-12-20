// RSS フィード（/blog/rss.xml）。載せるのはブログ記事だけ。ビルド時に1回だけ実行され、XML ファイルとして書き出される
import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getAllBlogs } from "../../lib/microcms";

export async function GET(context: APIContext) {
	const blogs = await getAllBlogs(); // 新しい順

	return rss({
		title: "Taku's Blog", // RSS リーダーに表示されるサイト名
		description: "Taku のブログの新着記事",
		site: new URL("/blog/", context.site), // フィードに載るサイトのリンク先（https://taku-ts.com/blog/）
		xmlns: { media: "http://search.yahoo.com/mrss/" }, // <media:...> という拡張タグを使うための宣言
		items: blogs.map((blog) => ({
			title: blog.title,
			description: blog.description, // 本文は載せず、続きはサイトで読んでもらう
			link: `/blog/${blog.id}/`, // ドメインが補われて https://taku-ts.com/blog/.../ になる
			pubDate: new Date(blog.publishedAt),
			// サムネイル（アイキャッチがある記事だけ）。幅は最大 400px。XML の中では & を &amp; と書く
			customData: blog.eyecatch && `<media:thumbnail url="${blog.eyecatch.url}?w=400&amp;fit=max" />`,
		})),
		customData: "<language>ja</language>", // 日本語のフィードだと伝える
	});
}
