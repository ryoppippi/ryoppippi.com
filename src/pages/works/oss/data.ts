import { readFile } from 'node:fs/promises';
import path from 'node:path';

export type OssProjectKind = 'featured' | 'project' | 'neovim' | 'contribution';

export type OssProject = {
	name: string;
	link: string;
	slug: string;
	description: string | null;
	icon: string;
	kind: OssProjectKind;
	tags: string[];
	stars: number | null;
};

type OssProjectSource = Omit<OssProject, 'link' | 'slug' | 'description' | 'kind' | 'stars'> &
	Partial<Pick<OssProject, 'link' | 'slug' | 'description' | 'kind'>> & {
		useGitHubPrimaryLanguage?: boolean;
	};

type OssStarSnapshot = {
	updatedAt: string;
	projects: Array<{ repo: string; stars: number; primaryLanguage?: string | null }>;
};

function githubRepository(link: string): string | null {
	try {
		const url = new URL(link);
		if (url.hostname !== 'github.com' && url.hostname !== 'www.github.com') {
			return null;
		}
		const [owner, repository] = url.pathname.split('/').filter(Boolean);
		return owner == null || repository == null
			? null
			: `${owner}/${repository.replace(/\.git$/, '')}`;
	} catch {
		return null;
	}
}

export function groupOssProjects(
	projects: readonly OssProject[],
	kind: OssProjectKind,
): OssProject[] {
	const group = projects.filter((project) => project.kind === kind);
	return kind === 'project' || kind === 'neovim'
		? group.toSorted((a, b) => (b.stars ?? -1) - (a.stars ?? -1))
		: group;
}

export async function loadOssProjects(root: string): Promise<OssProject[]> {
	const [source, starSnapshot] = await Promise.all([
		readFile(path.join(root, 'src/content/works/oss/list.json'), 'utf8'),
		readFile(path.join(root, 'src/content/works/oss/stars.json'), 'utf8'),
	]);
	const projects = JSON.parse(source) as OssProjectSource[];
	const stars = JSON.parse(starSnapshot) as OssStarSnapshot;
	const starCounts = new Map(stars.projects.map(({ repo, stars: count }) => [repo, count]));
	const primaryLanguages = new Map(
		stars.projects.map(({ repo, primaryLanguage }) => [repo, primaryLanguage ?? null]),
	);
	return Promise.all(
		projects.map(async (project) => {
			const { useGitHubPrimaryLanguage = false, ...projectData } = project;
			const link = project.link ?? `https://github.com/ryoppippi/${project.name}`;
			const repository = githubRepository(link);
			const primaryLanguage =
				repository == null ? null : (primaryLanguages.get(repository) ?? null);
			const tags =
				useGitHubPrimaryLanguage &&
				primaryLanguage != null &&
				!project.tags.includes(primaryLanguage)
					? [...project.tags, primaryLanguage]
					: project.tags;
			let description = project.description ?? null;
			if (description == null && repository != null) {
				try {
					const response = await fetch(`https://ungh.cc/repos/${repository}`);
					if (response.ok) {
						const data = (await response.json()) as {
							repo?: { description?: string | null };
						};
						description = data.repo?.description ?? null;
					}
				} catch {
					description = null;
				}
			}
			return {
				...projectData,
				link,
				slug: project.slug ?? `ryoppippi-${project.name}`,
				description,
				kind: project.kind ?? 'project',
				tags,
				stars: repository == null ? null : (starCounts.get(repository) ?? null),
			} satisfies OssProject;
		}),
	);
}

if (import.meta.vitest != null) {
	const { createFixture } = await import('fs-fixture');
	const { http, HttpResponse } = await import('msw');
	const { setupServer } = await import('msw/node');
	const server = setupServer(
		http.get('https://ungh.cc/repos/example/project', () =>
			HttpResponse.json({ repo: { description: 'External project' } }),
		),
	);
	beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
	afterAll(() => server.close());

	test('uses the GitHub primary language for opted-in OSS projects', async () => {
		await using fixture = await createFixture({
			'src/content/works/oss/list.json': JSON.stringify([
				{
					name: 'ccusage',
					link: 'https://github.com/ccusage/ccusage',
					icon: 'icon',
					tags: ['AI', 'CLI'],
					useGitHubPrimaryLanguage: true,
					description: 'Token usage analyser',
				},
			]),
			'src/content/works/oss/stars.json': JSON.stringify({
				updatedAt: '2026-08-25T00:00:00Z',
				projects: [{ repo: 'ccusage/ccusage', stars: 1, primaryLanguage: 'Rust' }],
			}),
		});

		expect(await loadOssProjects(fixture.getPath('.'))).toMatchObject([
			{ tags: ['AI', 'CLI', 'Rust'], stars: 1 },
		]);
	});

	test('loads a missing description from the linked GitHub repository', async () => {
		await using fixture = await createFixture({
			'src/content/works/oss/list.json': JSON.stringify([
				{
					name: 'project',
					link: 'https://github.com/example/project',
					icon: 'icon',
					tags: [],
				},
			]),
			'src/content/works/oss/stars.json': JSON.stringify({
				updatedAt: '2026-08-25T00:00:00Z',
				projects: [],
			}),
		});

		expect(await loadOssProjects(fixture.getPath('.'))).toMatchObject([
			{ description: 'External project' },
		]);
	});

	test('sorts regular projects by GitHub stars descending while preserving curated order for featured and contributions', () => {
		const projects: OssProject[] = [
			{
				name: 'featured-low',
				link: 'https://github.com/example/featured-low',
				slug: 'featured-low',
				description: null,
				icon: 'icon',
				kind: 'featured',
				tags: [],
				stars: 5,
			},
			{
				name: 'featured-high',
				link: 'https://github.com/example/featured-high',
				slug: 'featured-high',
				description: null,
				icon: 'icon',
				kind: 'featured',
				tags: [],
				stars: 50,
			},
			{
				name: 'more-low',
				link: 'https://github.com/example/more-low',
				slug: 'more-low',
				description: null,
				icon: 'icon',
				kind: 'project',
				tags: [],
				stars: 2,
			},
			{
				name: 'more-none',
				link: 'https://github.com/example/more-none',
				slug: 'more-none',
				description: null,
				icon: 'icon',
				kind: 'project',
				tags: [],
				stars: null,
			},
			{
				name: 'more-high',
				link: 'https://github.com/example/more-high',
				slug: 'more-high',
				description: null,
				icon: 'icon',
				kind: 'project',
				tags: [],
				stars: 100,
			},
			{
				name: 'more-tie-a',
				link: 'https://github.com/example/more-tie-a',
				slug: 'more-tie-a',
				description: null,
				icon: 'icon',
				kind: 'project',
				tags: [],
				stars: 2,
			},
			{
				name: 'neovim-low',
				link: 'https://github.com/example/neovim-low',
				slug: 'neovim-low',
				description: null,
				icon: 'icon',
				kind: 'neovim',
				tags: [],
				stars: 11,
			},
			{
				name: 'neovim-high',
				link: 'https://github.com/example/neovim-high',
				slug: 'neovim-high',
				description: null,
				icon: 'icon',
				kind: 'neovim',
				tags: [],
				stars: 28,
			},
			{
				name: 'upstream-first',
				link: 'https://github.com/upstream/first',
				slug: 'upstream-first',
				description: null,
				icon: 'icon',
				kind: 'contribution',
				tags: [],
				stars: null,
			},
			{
				name: 'upstream-second',
				link: 'https://github.com/upstream/second',
				slug: 'upstream-second',
				description: null,
				icon: 'icon',
				kind: 'contribution',
				tags: [],
				stars: null,
			},
		];

		expect(groupOssProjects(projects, 'featured').map((p) => p.name)).toEqual([
			'featured-low',
			'featured-high',
		]);
		expect(groupOssProjects(projects, 'project').map((p) => p.name)).toEqual([
			'more-high',
			'more-low',
			'more-tie-a',
			'more-none',
		]);
		expect(groupOssProjects(projects, 'neovim').map((p) => p.name)).toEqual([
			'neovim-high',
			'neovim-low',
		]);
		expect(groupOssProjects(projects, 'contribution').map((p) => p.name)).toEqual([
			'upstream-first',
			'upstream-second',
		]);
	});
}
