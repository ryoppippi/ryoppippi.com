import type { OxContentFilePageRender } from '@ox-content/vite-plugin/custom-host';
import { getBlogStaticPaths, resolvePageContext } from '@/utils/ssg/context.ts';

/** Markdown source companion routes derived from the blog collection. */
export const getStaticPaths = getBlogStaticPaths;

export const render: OxContentFilePageRender<{ slug: string }> = async (context, { params }) => {
	const { loadBlogPostSource } = await resolvePageContext(context);
	const source = await loadBlogPostSource(params.slug);
	return source == null
		? undefined
		: {
				body: source,
				contentType: 'text/markdown; charset=utf-8',
			};
};
