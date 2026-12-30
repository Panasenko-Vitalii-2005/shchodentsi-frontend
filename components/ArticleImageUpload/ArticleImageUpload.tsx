'use client';

import { useEffect, useState } from 'react';
import { useFormikContext } from 'formik';
import Image from 'next/image';

import type { ArticleFormValues } from '../CreateArticleForm/CreateArticleForm';
import css from './ArticleImageUpload.module.css';

interface ImageUploadProps {
  id: string;
}

export default function ImageUpload({ id }: ImageUploadProps) {
  const { values, setFieldValue, setFieldError, setFieldTouched } =
    useFormikContext<ArticleFormValues>();

  const [preview, setPreview] = useState('');

  useEffect(() => {
    if (!values.img) {
      setPreview('');
      return;
    }

    const imageUrl = URL.createObjectURL(values.img);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [values.img]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];

    if (!file) return;

    setFieldTouched('img', true, false);

    if (!file.type.startsWith('image/')) {
      setFieldValue('img', null, false);
      setFieldError('img', 'Можна завантажувати лише зображення');
      event.currentTarget.value = '';
      return;
    }

    if (file.size > 1024 * 1024) {
      setFieldValue('img', null, false);
      setFieldError('img', 'Розмір зображення не повинен перевищувати 1 МБ');
      event.currentTarget.value = '';
      return;
    }

    setFieldValue('img', file);
    event.currentTarget.value = '';
  };

  return (
    <>
      <Image
        src={preview || '/ArticleDefaultImage/defaultImage.jpg'}
        alt="Обкладинка статті"
        width={335}
        height={223}
        unoptimized={Boolean(preview)}
        className={css.preview}
      />

      <label htmlFor={id} className={css.uploadButton}>
        Завантажити фото
      </label>

      <input
        type="file"
        id={id}
        accept="image/*"
        onChange={handleImageChange}
        className={css.fileInput}
        name="img"
      />
    </>
  );
}
