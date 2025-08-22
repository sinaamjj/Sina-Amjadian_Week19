// ProductForm.jsx
import { useForm } from "react-hook-form";
import styles from "./ProductForm.module.css";

export default function ProductForm({ defaultValues, submitting, onSubmit }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    defaultValues,
    mode: "onChange",
  });

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      dir="rtl"
    >
      <div className={styles.field}>
        <label className={styles.label}>نام کالا</label>
        <input
          className={styles.input}
          {...register("name", { required: "نام کالا اجباری است" })}
        />
        {errors.name && (
          <span className={styles.error}>{errors.name.message}</span>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.label}>موجودی</label>
        <input
          type="number"
          className={styles.input}
          {...register("inventory", { required: "موجودی اجباری است" })}
        />
        {errors.inventory && (
          <span className={styles.error}>{errors.inventory.message}</span>
        )}
      </div>

      <div className={styles.field}>
        <label className={styles.label}>قیمت</label>
        <input
          type="number"
          className={styles.input}
          {...register("price", { required: "قیمت اجباری است" })}
        />
        {errors.price && (
          <span className={styles.error}>{errors.price.message}</span>
        )}
      </div>

      <div className={styles.actions}>
        <button
          className={`${styles.btn} ${styles.btnPrimary}`}
          type="submit"
          disabled={submitting || !isValid}
        >
          {submitting ? "در حال ثبت..." : " ثبت"}
        </button>
        <button
          className={`${styles.btn} ${styles.btnGhost}`}
          type="button"
          disabled={submitting}
          onClick={() => history.back()}
        >
          انصراف
        </button>
      </div>
    </form>
  );
}
