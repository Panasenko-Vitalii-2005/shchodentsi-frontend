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
  const { values, setFieldValue, setFieldError } = useFormikContext<ArticleFormValues>();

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
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFieldError('img', 'Invalid image');
      event.target.value = '';
      return;
    }

    if (file.size > 1024 * 1024) {
      setFieldError('img', 'Image size must not exceed 1MB');
      event.target.value = '';
      return;
    }

    setFieldError('img', undefined);
    setFieldValue('img', file);
    event.target.value = '';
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
      />
    </>
  );
}
