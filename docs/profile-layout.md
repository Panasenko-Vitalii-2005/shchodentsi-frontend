# Profile layout reference

Reference: the six local PNG exports in `../maket/`, named «Збережені статті»
and «Мої статті» at widths 375, 768 and 1440. Both tab selections are supplied.
These exports show populated lists; they do not contain empty-state designs.

## ProfilePage (implemented here)

| Property                            | 375          | 768          | 1440         |
| ----------------------------------- | ------------ | ------------ | ------------ |
| Content width                       | 335 px       | 704 px       | 1312 px      |
| Horizontal inset                    | 20 px        | 32 px        | 64 px        |
| Top padding below the shared header | 32 px        | 32 px        | 48 px        |
| Gap after AuthorInfo                | 32 px        | 32 px        | 48 px        |
| Tab group width                     | 335 px       | 422 px       | 422 px       |
| Tab group height / inset            | 48 px / 4 px | 48 px / 4 px | 48 px / 4 px |
| Tab button height                   | 40 px        | 40 px        | 40 px        |
| Tab font size / line height         | 16 / 24 px   | 16 / 24 px   | 18 / 27 px   |
| Gap from tab group to list          | 40 px        | 40 px        | 40 px        |
| Bottom padding after content        | 64 px        | 64 px        | 72 px        |

The tab group uses `#f1deff`, 12 px outer corners, and two equally sized buttons.
The selected button uses `#fbf5ff`, a 1 px neutral border and 8 px corners.
Both labels stay black. These colors match the exported pixels and retain the
project's CSS variable overrides. Focus, keyboard selection and the controlled
and uncontrolled props remain supported.

The selected label uses weight 500; the other label uses 400. The application
loads a local copy of [Inter](https://rsms.me/inter/) once in `app/globals.css`,
imported by the root layout. The global `--font-family` variable and body styles
apply it to every page, shared component and inherited form control. ProfilePage
inherits the global font and contains no font registration. Its license is included in
`public/fonts/Inter-LICENSE.txt`. Inter follows the existing component's font
declaration; the PNG exports cannot establish the exact Figma font family or
version. Optical sizing is disabled to keep the UI text metrics consistent.

The author and list remain ReactNode slots. ProfilePage owns the surrounding
spacing; each shared component owns its internal layout. Do not put an extra
section gutter or top margin inside either slot.

## Shared components

The feature branch includes updated `dev` (`0f5af00`) with HabbitsArticles and
ArticlesCard. Their list contract is reused, and ArticlesCard/Pagination styles
have been corrected against the exports. AuthorInfo is still absent. This change
does not add substitute components, sample data or requests to the production
profile route.

Shared ArticlesCard and Pagination changes still require their authors' review
before merge. The dimensions below describe the proposed implementation, not
an approval from those owners. They affect the public article lists, Popular
and author-list pagination as well as the profile.

- **AuthorInfo:** approximately 200 px circular avatar. On mobile, center the
  avatar above the text with a 24 px gap; on tablet and desktop, place text to its
  right with a 24 px gap and center it vertically. The name is 20 px on mobile
  and tablet, 32 px on desktop. Secondary text is 16 / 16 / 18 px respectively.
- **HabbitsArticles:** one / two / three columns at the reference widths, with
  24 px gaps. Card widths are 335 / 340 / approximately 421.33 px. Images are
  square, use cover cropping, and share the card's 16 px outer corners.
- **ArticlesCard:** `#f1deff` surface with 24 px body padding. Titles are 18 px
  on mobile and tablet, 26 px on desktop. The article action and bookmark sit
  on one row with an 8 px gap; the bookmark action is 50 px wide. Keep actions
  aligned across a row when titles wrap. Minimum body heights are 290 / 290 /
  308 px, including padding. The metadata-to-actions gap is 24 px. Both actions
  are at least 50 px high, and the bookmark remains a 50 px square.
- **Pagination:** 40 px above the load-more action. The button fills the content
  width on mobile and is centered at its content width on tablet and desktop.
- The displayed header and footer are also shared components. Their navigation,
  authenticated controls and typography are outside ProfilePage's slots.

Keep the original photos and the design's font available to the shared component
owners for final visual matching. A full-page screenshot cannot be validated
until those components and the real data container are integrated.

## Verification

The actual ProfilePage, HabbitsArticles, ArticlesCard, Pagination and
MessageNoStories are rendered in an isolated browser fixture without Providers,
AuthGuard or API requests. Temporary author content is used only to check the
slot spacing. Photos cropped from the supplied exports and fixture article
data exist only in the temporary verification directory, outside the app.

Check both tab selections at 375, 768 and 1440 px, including ready, idle,
loading, error and empty states. Confirm the geometry above, no horizontal
scrolling, the selected tab's appearance, keyboard focus/selection, retry, and
both empty-state link destinations. Empty-state typography cannot be compared
to the supplied exports because those designs are absent.

Also check all six cards, square image bounds, body heights, action dimensions
and alignment, load-more width/placement, and a 320 px stress case with long
unbroken titles. Verify the existing bookmark sign-in modal and pagination's
loading and exhausted states without making network requests.

The central font was also checked at all three reference widths with Header,
Footer, a heading, input and button rendered without ProfilePage. One font face
was loaded, and all those elements inherited Inter from the global stylesheet.
