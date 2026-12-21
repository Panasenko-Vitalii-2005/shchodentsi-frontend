'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { ErrorMessage, Field, Form, Formik, type FormikHelpers } from 'formik';
import * as Yup from 'yup';
import { registerUser } from '@/lib/api/auth';
import type { ApiErrorResponse } from '@/types/auth';
import styles from './RegistrationForm.module.css';

interface RegisterFormValues {
  name: string;
  email: string;
  password: string;
}

const initialValues: RegisterFormValues = {
  name: '',
  email: '',
  password: '',
};

const validationSchema = Yup.object({
  name: Yup.string().trim().required("Введіть ім'я та прізвище").max(32, 'Максимум 32 символи'),
  email: Yup.string()
    .trim()
    .required('Введіть пошту')
    .email('Введіть коректну пошту')
    .matches(/^[^\s@]+@(?:[^\s@.]+\.)+[^\s@.]{2,}$/, {
      message: 'Введіть коректну пошту',
      excludeEmptyString: true,
    })
    .max(64, 'Максимум 64 символи'),
  password: Yup.string()
    .required('Введіть пароль')
    .min(8, 'Мінімум 8 символів')
    .max(128, 'Максимум 128 символів'),
});

export default function RegistrationForm() {
  const router = useRouter();
  const [toastError, setToastError] = useState<string | null>(null);

  useEffect(() => {
    if (!toastError) {
      return;
    }

    const timer = setTimeout(() => {
      setToastError(null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [toastError]);

  const handleSubmit = async (
    values: RegisterFormValues,
    { setSubmitting }: FormikHelpers<RegisterFormValues>,
  ) => {
    setToastError(null);

    try {
      await registerUser({
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
      });

      router.push('/profile');
      router.refresh();
    } catch (error) {
      if (axios.isAxiosError<ApiErrorResponse>(error)) {
        const status = error.response?.status;
        const serverMessage = error.response?.data?.message;

        if (status === 409) {
          setToastError('Ця пошта вже зареєстрована');
        } else if (serverMessage) {
          setToastError(serverMessage);
        } else {
          setToastError('Не вдалося зареєструватись. Спробуйте ще раз.');
        }
      } else {
        setToastError('Сталася невідома помилка. Спробуйте ще раз.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      {toastError && (
        <div className={styles.toast} role="alert">
          <span className={styles.toastText}>{toastError}</span>
          <button
            type="button"
            className={styles.toastClose}
            aria-label="Закрити сповіщення"
            onClick={() => setToastError(null)}
          >
            ×
          </button>
        </div>
      )}

      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        validateOnChange={false}
        validateOnBlur={false}
        onSubmit={handleSubmit}
      >
        {({ errors, isSubmitting, submitCount }) => {
          const showError = submitCount > 0;

          return (
            <Form className={styles.form} noValidate>
              <div className={styles.fieldGroup}>
                <label className={styles.label} htmlFor="register-name">
                  Ім&apos;я та Прізвище*
                </label>
                <Field
                  id="register-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Ваше ім'я та прізвище"
                  className={`${styles.input} ${showError && errors.name ? styles.inputError : ''}`}
                  aria-invalid={showError && Boolean(errors.name)}
                />
                <ErrorMessage name="name" component="p" className={styles.errorText} />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.label} htmlFor="register-email">
                  Пошта*
                </label>
                <Field
                  id="register-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="hello@podorozhnyky.ua"
                  className={`${styles.input} ${
                    showError && errors.email ? styles.inputError : ''
                  }`}
                  aria-invalid={showError && Boolean(errors.email)}
                />
                <ErrorMessage name="email" component="p" className={styles.errorText} />
              </div>

              <div className={styles.fieldGroup}>
                <label className={styles.label} htmlFor="register-password">
                  Пароль*
                </label>
                <Field
                  id="register-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  placeholder="********"
                  className={`${styles.input} ${
                    showError && errors.password ? styles.inputError : ''
                  }`}
                  aria-invalid={showError && Boolean(errors.password)}
                />
                <ErrorMessage name="password" component="p" className={styles.errorText} />
              </div>

              <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <span className={styles.loader} aria-hidden="true" />
                    <span>Реєстрація...</span>
                  </>
                ) : (
                  'Зареєструватись'
                )}
              </button>

              <p className={styles.loginHint}>
                Вже є акаунт?{' '}
                <Link href="/auth/login" className={styles.loginLink}>
                  Авторизуватись
                </Link>
              </p>
            </Form>
          );
        }}
      </Formik>
    </div>
  );
}
