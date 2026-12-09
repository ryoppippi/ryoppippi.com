import type { OxContentCustomHostModule } from '@ox-content/vite-plugin/custom-host';
import { loadBlogPostMetadata } from '@/pages/blog/data.ts';
import { blogFeedItems } from '@/pages/blog/feed.ts';
import { fetchDotfilesReadme } from '@/pages/dotfiles/data.ts';
import { createDotfilesPageFiles } from '@/pages/dotfiles/routes.ts';
import { loadExternalMedia } from '@/pages/works/media/data.ts';
import { mediaFeedItems } from '@/pages/works/media/feed.ts';
import { loadBuildSiteState } from './context.ts';

const host = {
	async routes() {
		const dotfiles = await fetchDotfilesReadme(fetch);
		return createDotfilesPageFiles(dotfiles).map((file) => ({
			path: `/${file.outputPath}`,
			render: () => file,
		}));
	},
	async outputs(context) {
		if (context.mode === 'build') {
			const { posts, externalMedia } = await loadBuildSiteState(context);
			return {
				collections: { blog: blogFeedItems(posts), media: mediaFeedItems(externalMedia) },
			};
		}
		const [posts, media] = await Promise.all([
			context.memo('blog-metadata', loadBlogPostMetadata),
			loadExternalMedia(context.root),
		]);
		return { collections: { blog: blogFeedItems(posts), media: mediaFeedItems(media) } };
	},
} satisfies OxContentCustomHostModule;

export default host;
