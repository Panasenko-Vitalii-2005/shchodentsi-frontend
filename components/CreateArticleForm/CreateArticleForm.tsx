import { Field, Form, Formik } from 'formik';
import css from './CreateArticleForm.module.css';
import { useId } from 'react';

export default function CreateArticleForm() {
  const fieldId = useId();

  return (
    <Formik initialValues={{}} onSubmit={() => {}}>
      <Form>
        <label htmlFor={`${fieldId}-avatar`}>Обкладинка статті</label>

        <Field type="file" name="avatar" id={`${fieldId}-avatar`} />

        <button type="button">Завантажити фото</button>

        <label htmlFor={`${fieldId}-title`}>Заголовок</label>

        <Field type="text" name="title" id={`${fieldId}-title`} />

        <label htmlFor={`${fieldId}-category`}>Категорія</label>

        <Field as="select" id={`${fieldId}-category`}>
          {}
        </Field>

        <label htmlFor={`${fieldId}-comment`}>Текст статті</label>

        <Field as="textarea" id={`${fieldId}-comment`} rows={5} />

        <button type="button" />

        <button type="submit" />
      </Form>
    </Formik>
  );
}
