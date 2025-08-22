import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../store/authSlice";
import { yupResolver } from "@hookform/resolvers/yup";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import styles from "./Register.module.css";
import UnionIcon from "../img/Union.png";
import * as yup from "yup";

const registerSchema = yup
  .object({
    username: yup
      .string()
      .trim()
      .required("نام کاربری اجباری است")
      .min(3, "حداقل ۳ کاراکتر"),
    password: yup
      .string()
      .required("رمز عبور اجباری است")
      .min(8, "حداقل ۸ کاراکتر"),
    repeatPassword: yup
      .string()
      .required("تکرار رمز اجباری است")
      .oneOf([yup.ref("password")], "رمز عبور و تکرار آن یکسان نیست"),
  })
  .required();

function Register() {
  const dispatch = useDispatch();
  const { status, error } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(registerSchema),
    mode: "onChange",
    criteriaMode: "all",
  });

  const onSubmit = (data) => {
    dispatch(
      registerUser({
        username: data.username.trim(),
        password: data.password,
      })
    );
  };

  useEffect(() => {
    if (status === "succeeded") {
      toast.success("ثبت‌نام موفقیت‌آمیز بود 🎉");
      navigate("/login");
    }
  }, [status, navigate]);

  useEffect(() => {
    if (status === "failed") {
      const msg = typeof error === "string" ? error : error?.message;
      if (msg) toast.error(msg);
    }
  }, [status, error]);

  return (
    <form
      className={`${styles.container} ${styles.form}`}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className={styles.logo}>
        <img src={UnionIcon} alt="" />
      </div>
      <div>
        <h2 className={styles.formlog}>فرم ثبت نام</h2>
      </div>
      <div className={styles.field}>
        <input
          className={styles.input}
          placeholder="نام کاربری"
          {...register("username")}
        />
        {errors.username && (
          <span className={styles.error}>{errors.username.message}</span>
        )}
      </div>
      <div className={styles.field}>
        <input
          type="password"
          className={styles.input}
          placeholder="رمز عبور"
          {...register("password")}
        />
        {errors.password && (
          <span className={styles.error}>{errors.password.message}</span>
        )}
      </div>
      <div className={styles.field}>
        <input
          type="password"
          className={styles.input}
          placeholder="تکرار رمز"
          {...register("repeatPassword")}
        />
        {errors.repeatPassword && (
          <span className={styles.error}>{errors.repeatPassword.message}</span>
        )}
      </div>
      {status === "failed" && (
        <p className={styles.error}>
          {typeof error === "string" ? error : error?.message}
        </p>
      )}
      <button
        type="submit"
        className={`${styles.btn} ${styles.btnPrimary}`}
        disabled={status === "loading" || !isValid}
      >
        {status === "loading" ? "در حال ثبت..." : "ثبت نام"}
      </button>

      <p className={styles.account}>
        <Link to="/login" className={styles.link}>
          حساب کاربری دارید؟
        </Link>
      </p>
    </form>
  );
}

export default Register;
