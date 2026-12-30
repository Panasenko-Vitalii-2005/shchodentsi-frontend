'use client';

import * as Select from '@radix-ui/react-select';
import { useFormikContext } from 'formik';

import type { Category } from '@/lib/api/categories';
import css from './CategorySelect.module.css';

interface CategorySelectProps {
  categories: Category[];
  id: string;
  disabled?: boolean;
}

interface FormValues {
  category: string;
}

export default function CategorySelect({ categories, id, disabled = false }: CategorySelectProps) {
  const { values, setFieldValue, setFieldTouched } = useFormikContext<FormValues>();

  const handleChange = (value: string) => {
    setFieldValue('category', value);
  };

  return (
    <Select.Root value={values.category} onValueChange={handleChange} disabled={disabled}>
      <Select.Trigger
        id={id}
        className={css.trigger}
        aria-label="Категорія"
        onBlur={() => setFieldTouched('category', true)}
      >
        <Select.Value placeholder="Категорія" />

        <Select.Icon className={css.icon}>
          <span />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Content
          className={css.content}
          position="popper"
          side="bottom"
          align="start"
          sideOffset={0}
          avoidCollisions={false}
        >
          <Select.Viewport className={css.viewport}>
            {categories.map((category) => (
              <Select.Item key={category._id} value={category._id} className={css.item}>
                <Select.ItemText>{category.name}</Select.ItemText>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
