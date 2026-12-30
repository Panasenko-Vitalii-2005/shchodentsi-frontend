# ProfilePage: UI integration

This branch implements the profile UI and MessageNoStories. Evelina owns the
profile API integration. There are no profile API adapters or new proxy routes
in this change.

## ProfilePage

Import ProfilePage from `components/ProfilePage/ProfilePage.tsx`. UI types live
in `types/profile.ts` and are also re-exported by the component.

- `authorInfo?: ReactNode`: pass the team's shared AuthorInfo element here.
- `articles?: Partial<Record<ProfileTab, ProfileArticlesState>>`: separate states
  for `saved` and `mine`.
- Uncontrolled usage: `initialTab?: 'saved' | 'mine'`, default `saved`, read on
  mount. Optional `onTabChange` reports selection changes.
- Controlled usage for the API container: `activeTab: ProfileTab` and required
  `onTabChange: (tab: ProfileTab) => void`. Do not also pass `initialTab`.
- Keyboard navigation also calls `onTabChange`. Load the initial tab in the API
  container; the callback is not called on mount.

Each tab state is one of:

| State                                     | Result                                                       |
| ----------------------------------------- | ------------------------------------------------------------ |
| `{ status: 'idle' }`                      | Neutral placeholder; no claim that the user's list is empty. |
| `{ status: 'loading' }`                   | Accessible loading indicator.                                |
| `{ status: 'error', onRetry? }`           | Error message and optional retry action.                     |
| `{ status: 'empty' }`                     | MessageNoStories with the appropriate text and link.         |
| `{ status: 'ready', content: ReactNode }` | Shared HabbitsArticles supplied by the container.            |

Omitted tab states default to `idle`. The route currently uses these defaults
until the API container and shared components are available. It does not show
fake profile details, fixture articles or a permanently running loader.

The container should pass `empty` only after a successful response with no
articles. Keep loading, failed and not-yet-requested states distinct. Cache tab
results separately or reset to loading when switching; ignore stale responses.
For subsequent pagination requests, keep the existing list in `ready` and pass
loading/hasMore/onLoadMore to the shared list and Pagination.

Use controlled tabs inside the future client API container so its query and the
selected panel share the same state:

```tsx
const [activeTab, setActiveTab] = useState<ProfileTab>('saved');

const articles: Partial<Record<ProfileTab, ProfileArticlesState>> = {
  saved: { status: 'loading' },
  mine: { status: 'empty' }, // Only after a successful empty response.
};

return (
  <ProfilePage
    activeTab={activeTab}
    onTabChange={setActiveTab}
    authorInfo={authorInfo}
    articles={articles}
  />
);
```

For a populated tab, supply the shared HabbitsArticles element as the `content`
of a `ready` state, using the props agreed with its owner. This UI does not
introduce a competing Article type or duplicate AuthorInfo, HabbitsArticles,
ArticlesCard, Pagination or modals.

## MessageNoStories

Import from `components/MessageNoStories/MessageNoStories.tsx`.

Required props: `text: string`, `buttonText: string`,
`href: '/articles' | '/new-article'`. Optional: `className: string`.

All three brief variants are exported as `MESSAGE_NO_STORIES` from
`components/MessageNoStories/messages.ts`. A page can pass its preset directly:

```tsx
<MessageNoStories {...MESSAGE_NO_STORIES.author} />
```

Custom text and button labels are still supported through the regular props.

| Context       | Text                                                                  | Button              | href           |
| ------------- | --------------------------------------------------------------------- | ------------------- | -------------- |
| Saved         | У вас ще немає збережених статей, мерщій збережіть вашу першу статтю! | До статей           | `/articles`    |
| Own           | Ви ще нічого не публікували, поділіться своєю першою статтею!         | Опублікувати статтю | `/new-article` |
| Public author | Цей користувач ще не публікував статей                                | Назад до статей     | `/articles`    |

ProfilePage selects the first two variants. The AuthorPage owner can reuse the
same component with the public-author text.

## Shared component contract

The team allowed ProfilePage's owner to choose the integration contract. Use:

- `AuthorInfo`: `user: Author`, importing the existing type from `types/author.ts`.
  This includes `_id`, `name`, `avatarUrl` and `articlesAmount`. The API container
  supplies the real article count; do not infer it from the saved-article count.
- `HabbitsArticles`: `articles: Article[]`, `isLoading: boolean`, `hasMore: boolean`,
  `onLoadMore: () => void`. The profile handles initial loading, error and empty
  states. When loading another page, keep the list visible and let the shared
  list pass `isLoading`, `hasMore` and `onLoadMore` to Pagination.
- After [PR #22](https://github.com/Panasenko-Vitalii-2005/shchodentsi-frontend/pull/22)
  is merged, add `fullWidthButton` for profile lists. The public Articles and
  Authors pages retain their compact default.
- Reuse `Article` from `types/article.ts`, now available in the updated `dev`.
  Do not define another article model in the profile branch.

The updated `dev` at `3fc30a4` includes HabbitsArticles and ArticlesCard. The
list props match the contract above. Pass `articles` explicitly to select the
presentational list: omitting it selects the public feed, which makes its own
requests. AuthorInfo is still absent. This change provides slots for the shared
elements; the API container will assemble them:

```tsx
// After integrating the shared AuthorInfo component.
const authorInfo = <AuthorInfo user={user} />;
const populatedTab: ProfileArticlesState = {
  status: 'ready',
  content: (
    <HabbitsArticles
      articles={items}
      isLoading={isFetchingNextPage}
      hasMore={hasMore}
      onLoadMore={loadMore}
      fullWidthButton
    />
  ),
};
```

## Remaining integration

- API requests, response mapping, stale-response handling and pagination belong
  to Evelina's container.
- Connect that container in `app/(private)/profile/page.tsx`.
- API integration is tracked separately in [PR #20](https://github.com/Panasenko-Vitalii-2005/shchodentsi-frontend/pull/20)
  and follows the UI merge. ProfilePage's props are unchanged for that container.
- The example above requires PR #22. The actual HabbitsArticles call is in
  `components/ProfilePage/ProfileContainer.tsx` in PR #20, not in this UI branch.
  When integrating that container after #22, its ready state should use
  `<HabbitsArticles {...list.listProps} fullWidthButton />`. Do not clone or
  rewrite the opaque ReactNode passed to ProfilePage to inject presentation props.
- ProfilePage's tab styles and surrounding spacing have been matched to the
  supplied PNG exports at 375, 768 and 1440 px. See [the layout reference](profile-layout.md)
  for dimensions and the remaining shared-component measurements.
- Verify the populated page after AuthorInfo, HabbitsArticles, ArticlesCard and
  the data container are integrated. The exports do not include empty states,
  so MessageNoStories still needs its own design reference for exact matching.

## Shared UI and dev baseline

The feature branch includes `dev` at `3fc30a4`. The shared list's 1/2/3-column
grid, 24 px gaps and 40 px pagination gap are reused unchanged.

ArticlesCard now matches the exported square images, 24 px body padding,
18/18/26 px titles, 290/290/308 px minimum body heights, 8 px action gap and
50 px controls. The metadata uses a decorative outline bookmark instead of a
platform-dependent emoji. These ArticlesCard changes were approved by its author.
Pagination is unchanged from dev: height 48 px, radius 8 px and content width.
PR #22 owns the optional `fullWidthButton` / `fullWidth` presentation variant.

The card styles also apply where ArticlesCard is used outside ProfilePage.
Article requests, bookmark handlers, authentication
state, hooks and API routes are unchanged from this dev baseline.

Inter is registered once in `app/globals.css`, imported by the root layout.
The body and global `--font-family` variable provide it throughout the app;
ProfilePage inherits the font instead of registering it in its CSS module.

ArticlesCard author [HannaYastremska approved the changes](https://github.com/Panasenko-Vitalii-2005/shchodentsi-frontend/pull/17#pullrequestreview-6537681675).
Pagination author [requested the separate option in #22](https://github.com/Panasenko-Vitalii-2005/shchodentsi-frontend/pull/17#issuecomment-8184902408).
Accordingly, this PR contains no changes to Pagination and leaves the component
implementation in its owner's PR. No changes were pushed to the API branch #20.
