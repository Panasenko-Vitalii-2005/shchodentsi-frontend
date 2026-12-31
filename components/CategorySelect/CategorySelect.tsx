'use client';

import * as Select from '@radix-ui/react-select';
import { useField, useFormikContext } from 'formik';

import type { Category } from '@/lib/api/categories';
import css from './CategorySelect.module.css';

interface CategorySelectProps {
  categories: Category[];
  id: string;
  disabled?: boolean;
}

export default function CategorySelect({ categories, id, disabled = false }: CategorySelectProps) {
  const [field, meta, helpers] = useField<string>('category');
  const { submitCount } = useFormikContext();

  return (
    <Select.Root
      value={field.value}
      onValueChange={(value) => {
        helpers.setValue(value);
        helpers.setTouched(true, false);
      }}
      disabled={disabled}
    >
      <Select.Trigger
        id={id}
        className={css.trigger}
        aria-label="Категорія"
        onBlur={() => helpers.setTouched(true)}
        aria-invalid={Boolean((meta.touched || submitCount > 0) && meta.error)}
      >
        <Select.Value placeholder="Категорія" />

        <Select.Icon className={css.icon}>
          <svg width="24" height="24" aria-hidden="true">
            <use href="/icons/sprite.svg#icon-keyboard_arrow_up" />
          </svg>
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
