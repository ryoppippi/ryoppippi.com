<div data-nosnippet class="siteNavigationActions">
	<a class="siteCvLink" href="/cv" rel="noopener noreferrer" target="_blank">
		<span class="siteCvLabel">
			cv <span class={['icon-[line-md--download-outline]', 'siteCvIcon']} aria-hidden="true"></span>
		</span>
	</a>
	<div class="siteTools">
		<span class="siteThemeControl" data-dark-mode></span>
		<a class="siteToolLink" aria-label="RSS feed" href="/feed.xml">
			<span class="icon-[line-md--rss]" aria-hidden="true"></span>
			<span class="visuallyHidden">RSS feed</span>
		</a>
		<a
			class="siteToolLink"
			aria-label="Source code on GitHub"
			href="https://github.com/ryoppippi/ryoppippi.com"
			rel="noopener noreferrer"
			target="_blank"
		>
			<span class="icon-[teenyicons--github-solid]" aria-hidden="true"></span>
			<span class="visuallyHidden">Source code</span>
		</a>
	</div>
</div>

<style>
	.siteNavigationActions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.5rem;
	}

	.siteCvLink {
		position: relative;
		display: flex;
		flex-shrink: 0;
		align-items: center;
		min-height: 2.75rem;
		white-space: nowrap;
	}
	.siteCvLabel {
		display: flex;
		align-items: center;
	}
	.siteCvIcon {
		width: 1em;
		height: 1em;
		flex-shrink: 0;
	}
	.siteTools {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}
	.siteToolLink,
	.siteThemeControl,
	.siteTools :global(button) {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		font-size: 1.25rem;
		-webkit-tap-highlight-color: transparent;
	}
	@media (min-width: 48rem) {
		.siteNavigationActions {
			gap: 1rem;
		}
		.siteCvLink {
			display: block;
			width: 2.5rem;
			min-height: 0;
			padding: 0;
		}
		.siteTools {
			width: 4.375rem;
			justify-content: space-between;
			gap: 0;
		}
		.siteToolLink,
		.siteThemeControl,
		.siteTools :global(button) {
			display: flex;
			align-items: center;
			width: auto;
			height: auto;
			margin-block: auto;
			font-size: inherit;
		}
	}
	.visuallyHidden {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
		border: 0;
	}
</style>
