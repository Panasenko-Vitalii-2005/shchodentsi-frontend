'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import { loginUser } from '@/lib/api/auth';
import { useAuthStore } from '@/stores/authStore';
import { Formik, Form, Field, ErrorMessage, type FieldProps } from 'formik';
import * as Yup from 'yup';
import styles from './LoginForm.module.css';

interface LoginFormValues {
  email: string;
  password: string;
}

const validationSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email('Введіть коректну електронну адресу')
    .matches(/^[^\s@]+@(?:[^\s@.]+\.)+[^\s@.]{2,}$/, 'Введіть коректну електронну адресу')
    .max(64, 'Пошта не повинна перевищувати 64 символи')
    .required('Введіть електронну адресу'),
  password: Yup.string()
    .min(8, 'Пароль повинен містити щонайменше 8 символів')
    .max(128, 'Пароль не повинен перевищувати 128 символів')
    .required('Введіть пароль'),
});

export default function LoginForm() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const handleSubmit = async (values: LoginFormValues) => {
    const payload = {
      email: values.email.trim().toLowerCase(),
      password: values.password,
    };

    try {
      const response = await loginUser(payload);
      setUser(response.data);
      router.push('/profile');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;

        if (status === 401) {
          toast.error('Неправильна пошта або пароль');
        } else {
          toast.error('Не вдалося увійти. Спробуйте ще раз.');
        }
      } else {
        toast.error('Сталася неочікувана помилка. Спробуйте ще раз.');
      }
    }
  };

  return (
    <Formik
      initialValues={{
        email: '',
        password: '',
      }}
      validationSchema={validationSchema}
      validateOnChange={false}
      validateOnBlur={false}
      onSubmit={handleSubmit}
    >
      {({ isSubmitting, submitCount }) => (
        <Form className={styles.form} noValidate>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="email">
              Пошта*
            </label>

            <Field name="email">
              {({ field, meta }: FieldProps) => (
                <input
                  {...field}
                  className={`${styles.input} ${
                    submitCount > 0 && meta.error ? styles.inputError : ''
                  }`}
                  id="email"
                  type="email"
                  placeholder="hello@podorozhnyky.ua"
                  autoComplete="email"
                />
              )}
            </Field>

            {submitCount > 0 && (
              <ErrorMessage name="email" component="p" className={styles.errorMessage} />
            )}
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="password">
              Пароль*
            </label>

            <Field name="password">
              {({ field, meta }: FieldProps) => (
                <input
                  {...field}
                  className={`${styles.input} ${
                    submitCount > 0 && meta.error ? styles.inputError : ''
                  }`}
                  id="password"
                  type="password"
                  placeholder="********"
                  autoComplete="current-password"
                />
              )}
            </Field>

            {submitCount > 0 && (
              <ErrorMessage name="password" component="p" className={styles.errorMessage} />
            )}
          </div>

          <button type="submit" className={styles.submit} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <span className={styles.spinner} aria-hidden="true" />
                <span>Вхід...</span>
              </>
            ) : (
              'Увійти'
            )}
          </button>

          <p className={styles.registerText}>
            Немає акаунту?{' '}
            <Link className={styles.registerLink} href="/auth/register">
              Зареєструватись
            </Link>
          </p>
        </Form>
      )}
    </Formik>
  );
}
