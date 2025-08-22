import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { loginUser } from "../store/authSlice";
import { toast } from "react-toastify";
import styles from "./Login.module.css";
import { Link } from "react-router-dom";
import UnionIcon from "../img/Union.png";
import * as yup from "yup";

const loginSchema = yup.object({
  username: yup
    .string()
    .trim()
    .required("نام کاربری اجباری است")
    .min(3, "حداقل ۳ کاراکتر"),
  password: yup
    .string()
    .required("رمز عبور اجباری است")
    .min(8, "حداقل ۸ کاراکتر"),
});

function Login() {
  const dispatch = useDispatch();
  const { status, error, token } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm({
    resolver: yupResolver(loginSchema),
    mode: "onChange",
  });

  const onSubmit = (data) => {
    dispatch(loginUser({ username: data.username, password: data.password }));
  };

  useEffect(() => {
    if (status === "succeeded" && token) {
      toast.success("ورود موفق بود ✅");
      navigate("/dashboard");
    }
  }, [status, token, navigate]);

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
        <h2 className={styles.formlog}>فرم ورود</h2>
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

      {status === "failed" && (
        <p className={styles.error}>
          {typeof error === "string" ? error : error?.message}
        </p>
      )}

      <button
        className={`${styles.btn} ${styles.btnPrimary}`}
        type="submit"
        disabled={status === "loading" || !isValid}
      >
        {status === "loading" ? "در حال ورود..." : "ورود"}
      </button>

      <p className={styles.account}>
        <Link to="/" className={styles.link}>
          ایجاد حساب کاربری!
        </Link>
      </p>
    </form>
  );
}

export default Login;
