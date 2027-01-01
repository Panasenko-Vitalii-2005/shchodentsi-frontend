import CreateArticleForm from '../CreateArticleForm/CreateArticleForm';
import css from './CreateArticle.module.css';

export default function CreateArticle() {
  return (
    <section className={css.container}>
      <h1 className={css.title}>Створити нову статтю</h1>
      <CreateArticleForm />
    </section>
  );
}
