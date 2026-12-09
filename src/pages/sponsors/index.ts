import type { SiteAssets } from '@/components/SiteLayout/assets.ts';
import { definePage } from '@/components/SiteLayout/page.ts';
import type { OxContentFilePageRender } from '@ox-content/vite-plugin/custom-host';
import Sponsors from './Sponsors.svelte';
import { resolvePageContext } from '@/utils/ssg/context.ts';

/** Sponsors endpoint shared by dev and SSG. */
export const render: OxContentFilePageRender = async (context) => {
	const { assets } = await resolvePageContext(context);
	return createSponsorsPageFile(assets);
};

/**
 * Renders the sponsors page.
 *
 * @param assets - Bundled site assets referenced by the page.
 * @returns The generated sponsors page.
 */
export function createSponsorsPageFile(assets: SiteAssets) {
	return definePage({
		component: Sponsors,
		componentProps: {},
		outputPath: 'sponsors/index.html',
		sourcePaths: ['src/pages/sponsors'],
		title: 'sponsors',
		pathname: '/sponsors/',
		description:
			"Support @ryoppippi's open-source projects, technical writing, and talks through GitHub Sponsors.",
		assets,
		pageModule: '/src/pages/sponsors/Sponsors.svelte',
		style: 'sponsors',
	});
}
