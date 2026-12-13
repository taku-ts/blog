// 日付の表示用（ビルド時に実行される）
// microCMS の日付は UTC（末尾が Z）なので、日本時間に直してから表示する
const formatter = new Intl.DateTimeFormat("ja-JP", {
	timeZone: "Asia/Tokyo",
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
});

/** "2026-12-06T15:08:56.527Z" → "2026/12/07" */
export function formatDate(iso: string): string {
	return formatter.format(new Date(iso));
}
