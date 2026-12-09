import type { SiteAssets } from '@/components/SiteLayout/assets.ts';
import type { PostListItem } from '@/lib/post-list.ts';
import { definePage } from '@/components/SiteLayout/page.ts';
import type { OxContentFilePageRender } from '@ox-content/vite-plugin/custom-host';
import Media from './Media.svelte';
import { resolvePageContext } from '@/utils/ssg/context.ts';

/** Media index; feeds are emitted by Ox Content in development and production. */
export const render: OxContentFilePageRender = async (context) => {
	const { assets, loadExternalMedia } = await resolvePageContext(context);
	return createMediaPageFile(await loadExternalMedia(), assets);
};

/**
 * Renders the podcasts and videos page.
 *
 * @param items - Curated external media to render.
 * @param assets - Bundled site assets referenced by the page.
 * @returns The generated media page.
 */
export function createMediaPageFile(items: PostListItem[], assets: SiteAssets) {
	const sorted = items.toSorted((a, b) => b.pubDate.localeCompare(a.pubDate));
	return definePage({
		component: Media,
		componentProps: { items: sorted },
		outputPath: 'works/media/index.html',
		sourcePaths: [
			'src/lib/post-list.ts',
			'src/components/WorksNav',
			'src/components/WorksSection',
			'src/components/WorksNav/WorksProse.css',
			'src/pages/works/media',
			'src/content/works/media/list.json',
		],
		title: 'media',
		pathname: '/works/media/',
		description: 'Podcasts, interviews, and videos featuring @ryoppippi.',
		assets,
		pageModule: '/src/pages/works/media/Media.svelte',
		style: 'works/media',
	});
}
