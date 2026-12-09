import type { SiteAssets } from '@/components/SiteLayout/assets.ts';
import { definePage } from '@/components/SiteLayout/page.ts';
import { loadTalks, type Talk } from './data.ts';
import type { OxContentFilePageRender } from '@ox-content/vite-plugin/custom-host';
import Talks from './Talks.svelte';
import { resolvePageContext } from '@/utils/ssg/context.ts';

/** Talks endpoint shared by dev and SSG. */
export const render: OxContentFilePageRender = async (context) => {
	const { assets } = await resolvePageContext(context);
	return createTalksPageFile(await loadTalks(), assets);
};

/**
 * Renders the talks page.
 *
 * @param talks - Talks loaded from the talks data source.
 * @param assets - Bundled site assets referenced by the page.
 * @returns The generated talks page.
 */
export function createTalksPageFile(talks: Talk[], assets: SiteAssets) {
	return definePage({
		component: Talks,
		componentProps: { talks },
		outputPath: 'works/talks/index.html',
		sourcePaths: [
			'src/pages/works/talks/data.ts',
			'src/components/WorksNav',
			'src/components/WorksSection',
			'src/components/WorksNav/WorksProse.css',
			'src/pages/works/talks',
		],
		title: 'talks',
		pathname: '/works/talks/',
		description:
			'Conference talks and presentations by @ryoppippi, with event links, slides, and videos.',
		assets,
		pageModule: '/src/pages/works/talks/Talks.svelte',
		style: 'works/talks',
	});
}
