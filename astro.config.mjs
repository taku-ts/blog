// @ts-check
import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
	// 公開URL（sitemap・canonical・RSSなど絶対URLの生成に使う）
	// 独自ドメイン前提なので base は設定しない
	site: 'https://taku-ts.com',

	// ビルド時に全ページの URL を集めて sitemap を作る
	integrations: [sitemap()],

	// 環境変数の定義（.env または GitHub Secrets から読み込む。未設定ならエラーになる）
	env: {
		schema: {
			// microCMS のサービスID（https://★.microcms.io の部分）。秘密ではない
			MICROCMS_SERVICE_DOMAIN: envField.string({ context: 'server', access: 'public' }),
			// microCMS の API キー。secret = ビルド時のサーバー側コードからしか読めない
			MICROCMS_API_KEY: envField.string({ context: 'server', access: 'secret' }),
		},
	},
});
