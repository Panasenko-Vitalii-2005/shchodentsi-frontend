'use client';

import { ErrorMessage, Field, Form, Formik } from 'formik';
import * as Yup from 'yup';
import css from './CreateArticleForm.module.css';
import { useId } from 'react';
import { fetchCategories } from '@/lib/api/categories';
import { useQuery } from '@tanstack/react-query';
import CategorySelect from '../CategorySelect/CategorySelect';
import ImageUpload from '../ArticleImageUpload/ArticleImageUpload';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import { createArticle } from '@/lib/api/articles';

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

export const MAX_FILE_SIZE = 1024 * 1024;

const ArticleFormSchema = Yup.object({
  title: Yup.string()
    .trim()
    .required('Введіть заголовок')
    .min(2, 'Мінімум 2 символи')
    .max(40, 'Максимум 40 символів'),

  category: Yup.string().required('Оберіть категорію'),

  article: Yup.string()
    .trim()
    .required('Введіть текст статті')
    .min(12, 'Мінімум 12 символів')
    .max(3000, 'Максимум 3000 символів'),

  img: Yup.mixed<File>()
    .nullable()
    .required('Завантажте обкладинку')
    .test(
      'fileSize',
      'Розмір зображення не повинен перевищувати 1 МБ',
      (file) => !file || file.size <= MAX_FILE_SIZE,
    )
    .test(
      'fileType',
      'Можна завантажувати лише зображення',
      (file) => !file || file.type.startsWith('image/'),
    ),
});

export default function CreateArticleForm() {
  const fieldId = useId();

  const router = useRouter();

  const handleSubmit = async (values: ArticleFormValues) => {
    if (!values.img) return;

    const formData = new FormData();

    formData.append('img', values.img);
    formData.append('title', values.title);
    formData.append('category', values.category);
    formData.append('article', values.article);

    try {
      const response = await createArticle(formData);

      router.push(`/articles/${response.data._id}`);
    } catch (error) {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;

      toast.error(message || 'Не вдалося створити статтю. Спробуйте ще раз.');
    }
  };

  const {
    data: categories = [],
    isError,
    isPending,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  return (
    <Formik
      initialValues={initialValues}
      onSubmit={handleSubmit}
      validationSchema={ArticleFormSchema}
    >
      {({ errors, touched, submitCount, isSubmitting }) => {
        return (
          <Form className={css.form} noValidate>
            <label htmlFor={`${fieldId}-img`} className={css.label}>
              Обкладинка статті
            </label>

            <ImageUpload id={`${fieldId}-img`} />

            <ErrorMessage name="img" component="span" className={css.error} />

            <label htmlFor={`${fieldId}-title`} className={css.label}>
              Заголовок
            </label>

            <Field
              type="text"
              name="title"
              id={`${fieldId}-title`}
              placeholder="Введіть заголовок історії"
              className={`${css.input} ${
                (touched.title || submitCount > 0) && errors.title ? css.error : ''
              }`}
              aria-invalid={Boolean((touched.title || submitCount > 0) && errors.title)}
            />

            <ErrorMessage name="title" component="span" className={css.error} />

            <label htmlFor={`${fieldId}-category`} className={css.label}>
              Категорія
            </label>

            <CategorySelect
              id={`${fieldId}-category`}
              categories={categories}
              disabled={isPending || isError}
            />

            <ErrorMessage name="category" component="span" className={css.error} />

            <label htmlFor={`${fieldId}-article`} className={css.label}>
              Текст статті
            </label>

            <Field
              as="textarea"
              id={`${fieldId}-article`}
              name="article"
              rows={5}
              placeholder="Ваша стаття тут"
              className={`${css.textarea} ${
                (touched.article || submitCount > 0) && errors.article ? css.error : ''
              }`}
              aria-invalid={Boolean((touched.article || submitCount > 0) && errors.article)}
            />

            <ErrorMessage name="article" component="span" className={css.error} />

            <div className={css.buttonThumb}>
              <button
                type="button"
                className={css.button}
                onClick={() => router.back()}
                disabled={isSubmitting}
              >
                Відмінити
              </button>

              <button type="submit" className={css.button} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <span className={css.loader} aria-hidden="true" />
                    Збереження...
                  </>
                ) : (
                  'Зберегти'
                )}
              </button>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
}
