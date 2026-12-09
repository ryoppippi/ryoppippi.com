import type {
	MaybePromise,
	OxContentCustomHostAssetsContext,
	OxContentCustomHostBaseContext,
	OxContentCustomHostRoutesContext,
	OxContentFileRouteEntry,
} from '@ox-content/vite-plugin/custom-host';
import { rewriteCollectionAssetUrls } from '@ox-content/vite-plugin';
import type { BlogPost, BlogPostMetadata } from '@/pages/blog/data.ts';
import type { ShowcaseProject } from '@/pages/works/showcase/data.ts';
import type { PostListItem } from '@/lib/post-list.ts';
import {
	resolveDevSiteAssets,
	resolveSiteAssets,
	type SiteAssets,
} from '@/components/SiteLayout/assets.ts';
import {
	loadBlogPost,
	loadBlogPostMetadata,
	loadBlogPostSource,
	loadBlogPosts,
} from '@/pages/blog/data.ts';
import { loadExternalMedia } from '@/pages/works/media/data.ts';
import { loadShowcase } from '@/pages/works/showcase/data.ts';
import { collectionAssetUrls } from './content-assets.ts';
import { inlineBuiltHomeStyles } from './home-styles.ts';
import { createPageMarkdownRenderer } from './markdown.ts';

/** Page data and assets resolved uniformly across dev and production builds. */
export type PageContext = {
	root: string;
	assets: SiteAssets;
	loadBlogPost: (slug: string) => MaybePromise<BlogPost | null>;
	loadBlogPostMetadata: () => MaybePromise<BlogPostMetadata[]>;
	loadBlogPostSource: (slug: string) => MaybePromise<string | null>;
	loadExternalMedia: () => MaybePromise<PostListItem[]>;
	loadShowcase: () => MaybePromise<ShowcaseProject[]>;
};

type BuildSiteState = {
	posts: BlogPost[];
	publishedPosts: BlogPost[];
	showcase: ShowcaseProject[];
	externalMedia: PostListItem[];
	assets: SiteAssets;
};

const buildStates = new WeakMap<OxContentCustomHostAssetsContext, Promise<BuildSiteState>>();

/** Loads and caches the shared production build snapshot per host build pass. */
export function loadBuildSiteState(
	context: OxContentCustomHostBaseContext,
): Promise<BuildSiteState> {
	const existing = buildStates.get(context.assets);
	if (existing != null) return existing;

	const pending = (async () => {
		const renderContent = createPageMarkdownRenderer(context);
		const [posts, showcase, externalMedia, contentAssets] = await Promise.all([
			loadBlogPosts(renderContent),
			loadShowcase(renderContent),
			loadExternalMedia(context.root),
			context.assets.collectionManifest(),
		]);
		if (contentAssets == null) throw new Error('The site requires a collection asset snapshot');

		const assetUrls = collectionAssetUrls(contentAssets);
		const renderedPosts = posts.map((post) => ({
			...post,
			html: rewriteCollectionAssetUrls({
				html: post.html,
				pagePath: `/blog/${post.filename}/`,
				manifest: contentAssets,
			}).html,
		}));
		const renderedShowcase = showcase.map((project) => ({
			...project,
			image:
				project.image == null
					? undefined
					: (assetUrls.get(new URL(project.image, 'https://content.invalid').pathname) ??
						project.image),
		}));
		const publishedPosts = renderedPosts.filter((post) => post.isPublished);
		const islandModules = [
			...new Set(
				publishedPosts.flatMap(({ clientModules }) =>
					clientModules.map(({ moduleId }) => moduleId),
				),
			),
		];
		const assets = await inlineBuiltHomeStyles(
			context.assets,
			resolveSiteAssets(context.assets, islandModules),
		);

		return {
			posts: renderedPosts,
			publishedPosts,
			showcase: renderedShowcase,
			externalMedia,
			assets,
		};
	})().catch((error) => {
		buildStates.delete(context.assets);
		throw error;
	});

	buildStates.set(context.assets, pending);
	return pending;
}

/** Resolves lazy dev loaders or the cached production snapshot for a page render. */
export async function resolvePageContext(
	context: OxContentCustomHostBaseContext,
): Promise<PageContext> {
	if (context.mode === 'build') {
		const state = await loadBuildSiteState(context);
		return {
			root: context.root,
			assets: state.assets,
			loadBlogPost: (slug) => state.publishedPosts.find((post) => post.filename === slug) ?? null,
			loadBlogPostMetadata: () => state.publishedPosts,
			loadBlogPostSource: (slug) =>
				state.publishedPosts.find((post) => post.filename === slug)?.source ?? null,
			loadExternalMedia: () => state.externalMedia,
			loadShowcase: () => state.showcase,
		};
	}

	const assets = resolveDevSiteAssets(context.assets);
	const renderContent = createPageMarkdownRenderer(context, assets);
	return {
		root: context.root,
		assets,
		loadBlogPost: (slug) => loadBlogPost(slug, renderContent),
		loadBlogPostMetadata,
		loadBlogPostSource,
		loadExternalMedia: () => loadExternalMedia(context.root),
		loadShowcase: () => loadShowcase(renderContent),
	};
}

/** Enumerates blog post slugs for dynamic file-based blog routes. */
export async function getBlogStaticPaths(
	context: OxContentCustomHostRoutesContext,
): Promise<readonly OxContentFileRouteEntry<{ slug: string }>[]> {
	const posts =
		context.mode === 'build'
			? (await loadBuildSiteState(context)).publishedPosts
			: await context.memo('blog-metadata', loadBlogPostMetadata);
	return posts.map(({ filename }) => ({ params: { slug: filename } }));
}
