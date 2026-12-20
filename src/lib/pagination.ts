// 記事一覧（/blog/）とタグ別一覧（/blog/tags/{id}/）で共通の、ページ分けの処理
import type { PaginateFunction } from "astro";
import type { Blog, Tag } from "./microcms";

/** 1ページに出す記事の数 */
const PAGE_SIZE = 10;

/** タグと、そのタグが付いた記事の数 */
export type TagCount = Tag & { count: number };

/** 記事に付いているタグを集めて数える（多い順）。記事が0件のタグは含まれない */
export function countTags(blogs: Blog[]): TagCount[] {
	const counts = new Map<string, TagCount>(); // タグの id をキーにして数える
	for (const tag of blogs.flatMap((blog) => blog.tags ?? [])) {
		const count = (counts.get(tag.id)?.count ?? 0) + 1;
		counts.set(tag.id, { id: tag.id, name: tag.name, count });
	}
	return [...counts.values()].sort((a, b) => b.count - a.count);
}

/**
 * 記事を PAGE_SIZE 件ずつに分ける。getStaticPaths の中で使う
 * Astro 標準の paginate() だと2ページ目が /blog/2/ になるので、/blog/page/2/ に整える
 */
export function paginateBlogs<P extends Record<string, unknown>>(
	paginate: PaginateFunction,
	blogs: Blog[],
	props: P, // 各ページに渡すデータ
	params: Record<string, string> = {}, // page 以外の URL の変数（tag など）
) {
	return paginate(blogs, {
		pageSize: PAGE_SIZE,
		props,
		params,
		// 「前へ」「次へ」のリンク先：/blog/2 → /blog/page/2/
		format: (url) => `${url.replace(/\/(\d+)$/, "/page/$1")}/`,
	}).map((route) => ({
		...route,
		// 実際に作るページの URL。1ページ目は page が undefined なので、/blog/ のまま
		params: { ...route.params, page: route.params.page && `page/${route.params.page}` },
	}));
}
