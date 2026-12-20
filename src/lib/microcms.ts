// microCMS から記事・タグを取得する関数
// ビルド時（getStaticPaths や .astro の frontmatter）にだけ呼ばれる。ブラウザでは動かない
import { MICROCMS_API_KEY, MICROCMS_SERVICE_DOMAIN } from "astro:env/server";

// ===== 型（microCMS で作ったフィールドに合わせる） =====

export type Tag = {
	id: string; // コンテンツID（ts-js, github など）
	name: string;
};

export type Blog = {
	id: string; // コンテンツID（自動生成）→ /blog/{id}/ になる
	title: string;
	description?: string; // 任意項目（空だとキー自体が返ってこないことがある）
	content: string; // リッチエディタの HTML
	eyecatch?: { url: string; width: number; height: number };
	tags?: Tag[];
	isPr?: boolean; // 広告（アフィリエイトリンクなど）を含む記事なら true。項目を足す前の記事では値がないことがある
	// 以下は microCMS が自動で付ける日付（ISO 8601 形式の文字列）
	publishedAt: string; // 最初に公開した日時
	revisedAt: string; // 最後に公開し直した日時
	createdAt: string;
	updatedAt: string;
};

// 一覧（リスト形式）の API が返す形
type ListResponse<T> = {
	contents: T[];
	totalCount: number; // 全件数
	offset: number;
	limit: number;
};

// ===== 共通の取得処理 =====

const BASE_URL = `https://${MICROCMS_SERVICE_DOMAIN}.microcms.io/api/v1`;

async function request<T>(path: string, query: Record<string, string> = {}): Promise<T> {
	const url = `${BASE_URL}/${path}?${new URLSearchParams(query)}`;
	const res = await fetch(url, {
		headers: { "X-MICROCMS-API-KEY": MICROCMS_API_KEY }, // API キーはヘッダーで送る
	});
	if (!res.ok) {
		// キーはエラーメッセージに含めない
		throw new Error(`microCMS の取得に失敗しました: ${res.status} ${res.statusText}（/${path}）`);
	}
	return res.json() as Promise<T>;
}

// 1回で取れるのは最大100件なので、全件そろうまで offset をずらして繰り返し取得する
async function getAll<T>(endpoint: string, query: Record<string, string> = {}): Promise<T[]> {
	const limit = 100;
	const items: T[] = [];
	let offset = 0;
	while (true) {
		const data = await request<ListResponse<T>>(endpoint, { ...query, limit: String(limit), offset: String(offset) });
		items.push(...data.contents);
		offset += limit;
		if (offset >= data.totalCount) break;
	}
	return items;
}

// ===== ページから使う関数 =====

/** 公開中の記事をすべて取得する（新しい順） */
export function getAllBlogs(): Promise<Blog[]> {
	return getAll<Blog>("blogs", { orders: "-publishedAt" });
}

/** タグをすべて取得する */
export function getAllTags(): Promise<Tag[]> {
	return getAll<Tag>("tags");
}
