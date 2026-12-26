import HabbitsArticlesFeed, { type HabbitsArticlesFeedProps } from './HabbitsArticlesFeed';
import HabbitsArticlesList, { type HabbitsArticlesListProps } from './HabbitsArticlesList';

type HabbitsArticlesProps = HabbitsArticlesFeedProps | HabbitsArticlesListProps;

export default function HabbitsArticles(props: HabbitsArticlesProps) {
  if ('articles' in props) {
    return <HabbitsArticlesList {...props} />;
  }

  return <HabbitsArticlesFeed {...props} />;
}
