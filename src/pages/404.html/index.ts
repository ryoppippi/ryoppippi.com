import type { SiteAssets } from '@/components/SiteLayout/assets.ts';
import { definePage } from '@/components/SiteLayout/page.ts';
import type { OxContentFilePageRender } from '@ox-content/vite-plugin/custom-host';
import Error from './Error.svelte';
import { resolvePageContext } from '@/utils/ssg/context.ts';

/** Prerendered error document. */
export const render: OxContentFilePageRender = async (context) => {
	const { assets } = await resolvePageContext(context);
	return createErrorPageFile(assets);
};

/**
 * Renders the non-indexable error page.
 *
 * @param assets - Bundled site assets referenced by the page.
 * @returns The generated error page.
 */
export function createErrorPageFile(assets: SiteAssets) {
	return definePage({
		component: Error,
		componentProps: {},
		outputPath: '404.html',
		sourcePaths: ['src/pages/404.html'],
		title: 'page not found',
		pathname: '/404',
		description: 'The requested page could not be found.',
		indexable: false,
		assets,
		pageModule: '/src/pages/404.html/Error.svelte',
		style: '404.html',
	});
}
