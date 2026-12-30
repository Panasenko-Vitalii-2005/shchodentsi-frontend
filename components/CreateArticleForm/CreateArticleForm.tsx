'use client';

import { Field, Form, Formik, FormikHelpers } from 'formik';
import css from './CreateArticleForm.module.css';
import { useId } from 'react';
import { fetchCategories } from '@/lib/api/categories';
import { useQuery } from '@tanstack/react-query';
import CategorySelect from '../CategorySelect/CategorySelect';
import ImageUpload from '../ArticleImageUpload/ArticleImageUpload';

export interface ArticleFormValues {
  title: string;
  category: string;
  article: string;
  img: File | null;
}

const initialValues: ArticleFormValues = {
  title: '',
  category: '',
  article: '',
  img: null,
};

export default function CreateArticleForm() {
  const fieldId = useId();

  const handleSubmit = (values: ArticleFormValues, actions: FormikHelpers<ArticleFormValues>) => {
    console.log(values);
    actions.resetForm();
  };

  const {
    data: categories = [],
    isError,
    isPending,
    // isLoading,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  return (
    <Formik initialValues={initialValues} onSubmit={handleSubmit}>
      <Form className={css.form}>
        <label htmlFor={`${fieldId}-img`} className={css.label}>
          Обкладинка статті
        </label>

        <ImageUpload id={`${fieldId}-img`} />

        <label htmlFor={`${fieldId}-title`} className={css.label}>
          Заголовок
        </label>

        <Field
          type="text"
          name="title"
          id={`${fieldId}-title`}
          placeholder="Введіть заголовок історії"
          className={css.input}
        />

        <label htmlFor={`${fieldId}-category`} className={css.label}>
          Категорія
        </label>

        <CategorySelect
          id={`${fieldId}-category`}
          categories={categories}
          disabled={isPending || isError}
        />

        <label htmlFor={`${fieldId}-article`} className={css.label}>
          Текст статті
        </label>

        <Field
          as="textarea"
          id={`${fieldId}-article`}
          name="article"
          rows={5}
          placeholder="Ваша стаття тут"
          className={css.textarea}
        />
        <div className={css.buttonThumb}>
          <button type="button" className={css.button}>
            Відмінити
          </button>

          <button type="submit" className={css.button}>
            Зберегти
          </button>
        </div>
      </Form>
    </Formik>
  );
}
